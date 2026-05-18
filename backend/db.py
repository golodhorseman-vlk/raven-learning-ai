from motor.motor_asyncio import AsyncIOMotorClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb+srv://snowknight0510_db_user:ZVgSaoDViZqgVBUd@hackathon-tomsk-2026.mznjcwa.mongodb.net/")

client = AsyncIOMotorClient(MONGO_URI)
db = client.learning_platform

users_collection = db.users
learning_paths_collection = db.learning_paths
pretests_collection = db.pretests
tests_collection = db.tests
resources_collection = db.resources
user_results_collection = db.user_results
