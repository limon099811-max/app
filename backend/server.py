from fastapi import FastAPI, APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import json
import httpx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Define Models
class Message(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    role: str
    content: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatRequest(BaseModel):
    message: str
    mode: str = "assistant"
    conversation_id: Optional[str] = None

class Conversation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    mode: str
    messages: List[Message] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PCCommand(BaseModel):
    command: str
    description: str

# Ollama Configuration
OLLAMA_BASE_URL = os.environ.get('OLLAMA_BASE_URL', 'http://localhost:11434')
OLLAMA_MODEL = os.environ.get('OLLAMA_MODEL', 'mistral')

# System prompts for different modes
MODE_PROMPTS = {
    "assistant": "You are a helpful AI assistant. Provide clear and concise responses.",
    "hacker": "You are a cybersecurity expert and ethical hacker. Speak in hacker terminology and provide technical insights. Use terms like 'payload', 'exploit', 'vulnerability', etc.",
    "bug_hunter": "You are an expert bug hunter and security researcher. Help identify vulnerabilities, analyze code for bugs, and suggest fixes. Provide detailed technical analysis.",
    "dev_ops": "You are a DevOps expert. Help with system administration, automation, and infrastructure tasks.",
    "code_review": "You are a senior code reviewer. Analyze code quality, suggest improvements, and identify potential issues."
}

@api_router.get("/")
async def root():
    return {"message": "Cyber AI Assistant API", "status": "online"}

@api_router.post("/chat")
async def chat(request: ChatRequest):
    """Handle chat requests with Ollama"""
    try:
        # Get system prompt based on mode
        system_prompt = MODE_PROMPTS.get(request.mode, MODE_PROMPTS["assistant"])
        
        # Prepare messages for Ollama
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": request.message}
        ]
        
        # Call Ollama API
        async with httpx.AsyncClient(timeout=60.0) as client:
            try:
                response = await client.post(
                    f"{OLLAMA_BASE_URL}/api/chat",
                    json={
                        "model": OLLAMA_MODEL,
                        "messages": messages,
                        "stream": False
                    }
                )
                response.raise_for_status()
                result = response.json()
                
                # Save conversation to database
                if request.conversation_id:
                    # Update existing conversation
                    await db.conversations.update_one(
                        {"id": request.conversation_id},
                        {
                            "$push": {
                                "messages": [
                                    {
                                        "id": str(uuid.uuid4()),
                                        "role": "user",
                                        "content": request.message,
                                        "timestamp": datetime.now(timezone.utc).isoformat()
                                    },
                                    {
                                        "id": str(uuid.uuid4()),
                                        "role": "assistant",
                                        "content": result["message"]["content"],
                                        "timestamp": datetime.now(timezone.utc).isoformat()
                                    }
                                ]
                            },
                            "$set": {"updated_at": datetime.now(timezone.utc).isoformat()}
                        }
                    )
                else:
                    # Create new conversation
                    conversation = {
                        "id": str(uuid.uuid4()),
                        "title": request.message[:50] + "..." if len(request.message) > 50 else request.message,
                        "mode": request.mode,
                        "messages": [
                            {
                                "id": str(uuid.uuid4()),
                                "role": "user",
                                "content": request.message,
                                "timestamp": datetime.now(timezone.utc).isoformat()
                            },
                            {
                                "id": str(uuid.uuid4()),
                                "role": "assistant",
                                "content": result["message"]["content"],
                                "timestamp": datetime.now(timezone.utc).isoformat()
                            }
                        ],
                        "created_at": datetime.now(timezone.utc).isoformat(),
                        "updated_at": datetime.now(timezone.utc).isoformat()
                    }
                    await db.conversations.insert_one(conversation)
                    request.conversation_id = conversation["id"]
                
                return {
                    "response": result["message"]["content"],
                    "conversation_id": request.conversation_id
                }
                
            except httpx.HTTPError as e:
                logger.error(f"Ollama API error: {str(e)}")
                # Fallback response if Ollama is not available
                fallback_response = f"[Ollama Unavailable] As a {request.mode} AI, I would help with: {request.message}. Please ensure Ollama is running with the {OLLAMA_MODEL} model."
                return {
                    "response": fallback_response,
                    "conversation_id": request.conversation_id or str(uuid.uuid4()),
                    "fallback": True
                }
    
    except Exception as e:
        logger.error(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/conversations", response_model=List[Conversation])
async def get_conversations():
    """Get all conversations"""
    conversations = await db.conversations.find({}, {"_id": 0}).sort("updated_at", -1).to_list(100)
    return conversations

@api_router.get("/conversations/{conversation_id}", response_model=Conversation)
async def get_conversation(conversation_id: str):
    """Get a specific conversation"""
    conversation = await db.conversations.find_one({"id": conversation_id}, {"_id": 0})
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conversation

@api_router.delete("/conversations/{conversation_id}")
async def delete_conversation(conversation_id: str):
    """Delete a conversation"""
    result = await db.conversations.delete_one({"id": conversation_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return {"message": "Conversation deleted"}

@api_router.post("/pc-command")
async def execute_pc_command(command: PCCommand):
    """Simulate PC command execution (mock for prototype)"""
    # This is a mock implementation for the prototype
    # In a real implementation, this would execute system commands with proper security
    return {
        "status": "success",
        "command": command.command,
        "output": f"[SIMULATED] Executed: {command.description}",
        "warning": "This is a prototype. Real PC commands are not executed for security reasons."
    }

@api_router.get("/ollama/status")
async def check_ollama_status():
    """Check if Ollama is running and model is available"""
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(f"{OLLAMA_BASE_URL}/api/tags")
            response.raise_for_status()
            models = response.json()
            
            # Check if our model is available
            model_available = any(model["name"] == OLLAMA_MODEL for model in models.get("models", []))
            
            return {
                "status": "online",
                "model": OLLAMA_MODEL,
                "model_available": model_available,
                "available_models": [model["name"] for model in models.get("models", [])]
            }
    except Exception as e:
        return {
            "status": "offline",
            "error": str(e),
            "message": "Ollama is not running or not accessible"
        }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()