from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import uuid
from typing import List

from db import learning_paths_collection, pretests_collection, tests_collection, resources_collection
from models import UserInput, ExtractedTags, LearningPath, MilestoneItem, TestModel, ResourceModel, TestSubmit
import llm_client
from utils import calculate_stars, evaluate_dsst, evaluate_persist

router = APIRouter()

@router.post("/extract-tags", response_model=ExtractedTags)
async def extract_tags(input_data: UserInput):
    tags = llm_client.extract_tags(input_data.prompt)
    return ExtractedTags(**tags)

class CreatePathRequest(BaseModel):
    user_id: str = "default_user"
    user_target: str
    user_skill_before: str
    user_time: str
    user_objective: str

@router.post("/create-path")
async def create_path(req: CreatePathRequest):
    milestones_names = llm_client.generate_milestones(req.user_skill_before, req.user_target, req.user_time)
    
    milestones = []
    for m in milestones_names:
        milestones.append(MilestoneItem(name=m))
        
    path_id = str(uuid.uuid4())
    
    new_path = LearningPath(
        path_id=path_id,
        user_id=req.user_id,
        user_target=req.user_target,
        user_skill_before=req.user_skill_before,
        user_time=req.user_time,
        user_objective=req.user_objective,
        milestones=milestones
    )
    
    await learning_paths_collection.insert_one(new_path.model_dump())
    return {"path_id": path_id, "milestones": milestones_names}

class UpdateAdaptPersistReq(BaseModel):
    path_id: str
    dsst_percent: float
    persist_percent: float

@router.post("/update-adapt-persist")
async def update_adapt_persist(req: UpdateAdaptPersistReq):
    adapt_str = evaluate_dsst(req.dsst_percent)
    persist_str = evaluate_persist(req.persist_percent)
    await learning_paths_collection.update_one(
        {"path_id": req.path_id},
        {"$set": {"user_adapt": adapt_str, "user_persist": persist_str}}
    )
    return {"status": "ok", "adapt": adapt_str, "persist": persist_str}

import httpx
import urllib.parse

class SubmitPretestsReq(BaseModel):
    path_id: str
    answers: dict

@router.post("/generate-pretests")
async def generate_pretests(path_id: str):
    path_data = await learning_paths_collection.find_one({"path_id": path_id})
    if not path_data:
        raise HTTPException(status_code=404, detail="Path not found")
        
    all_pretests = []
    for i, milestone in enumerate(path_data["milestones"]):
        m_name = milestone["name"]
        if not milestone.get("pretest_id"):
            pretest_qs = llm_client.generate_pretest(m_name, path_data["user_target"], path_data["user_skill_before"])
            pretest_id = str(uuid.uuid4())
            await pretests_collection.insert_one({"test_id": pretest_id, "milestone_name": m_name, "questions": pretest_qs})
            path_data["milestones"][i]["pretest_id"] = pretest_id
            all_pretests.append({"milestone": m_name, "test_id": pretest_id, "questions": pretest_qs})
        else:
            test_data = await pretests_collection.find_one({"test_id": milestone["pretest_id"]})
            all_pretests.append({"milestone": m_name, "test_id": milestone["pretest_id"], "questions": test_data["questions"]})
            
    await learning_paths_collection.update_one({"path_id": path_id}, {"$set": {"milestones": path_data["milestones"]}})
    return {"pretests": all_pretests}

@router.post("/submit-pretests-and-generate")
async def submit_pretests_and_generate(req: SubmitPretestsReq):
    path_data = await learning_paths_collection.find_one({"path_id": req.path_id})
    if not path_data:
        raise HTTPException(status_code=404, detail="Path not found")
        
    num_milestones = len(path_data["milestones"])
    time_per_milestone = f"({path_data['user_time']}) / {num_milestones}"
    
    async with httpx.AsyncClient(timeout=4.0) as client:
        for i, milestone in enumerate(path_data["milestones"]):
            m_name = milestone["name"]
            
            score = 0
            if milestone.get("pretest_id"):
                test_data = await pretests_collection.find_one({"test_id": milestone["pretest_id"]})
                user_ans = req.answers.get(m_name, [])
                if test_data:
                    for j, q in enumerate(test_data["questions"]):
                        if j < len(user_ans) and user_ans[j] == q.get("correct_answer"):
                            score += 1
            
            resources = llm_client.generate_resources(m_name, path_data["user_target"], path_data["user_skill_before"], path_data["user_objective"], path_data["user_adapt"], path_data["user_persist"], time_per_milestone, score)
            
            resource_ids = []
            for r in resources:
                link = r.get("link", "")
                try:
                    resp = await client.get(link, follow_redirects=True)
                    if resp.status_code >= 400:
                        raise Exception("Bad link")
                except:
                    query = urllib.parse.quote(r.get("title", m_name).encode('utf-8'))
                    r["link"] = f"https://www.youtube.com/results?search_query={query}"
                
                r_id = str(uuid.uuid4())
                resource_ids.append(r_id)
                r["resource_id"] = r_id
                r["milestone_name"] = m_name
                await resources_collection.insert_one(r)
                
            path_data["milestones"][i]["resources_ids"] = resource_ids
        
    await learning_paths_collection.update_one({"path_id": req.path_id}, {"$set": {"milestones": path_data["milestones"]}})
    return {"status": "ok"}

@router.get("/paths")
async def list_paths(user_id: str = "default_user"):
    cursor = learning_paths_collection.find({"user_id": user_id, "deleted": False})
    paths = await cursor.to_list(length=100)
    for p in paths:
        p["_id"] = str(p["_id"])
    return paths

@router.get("/paths/{path_id}")
async def get_path(path_id: str):
    path_data = await learning_paths_collection.find_one({"path_id": path_id, "deleted": False})
    if not path_data:
        raise HTTPException(status_code=404, detail="Path not found")
    path_data["_id"] = str(path_data["_id"])
    return path_data

@router.delete("/paths/{path_id}")
async def delete_path(path_id: str):
    await learning_paths_collection.update_one({"path_id": path_id}, {"$set": {"deleted": True}})
    return {"status": "deleted"}

@router.get("/resources")
async def get_resources(milestone_name: str):
    cursor = resources_collection.find({"milestone_name": milestone_name})
    resources = await cursor.to_list(length=100)
    for r in resources:
        r["_id"] = str(r["_id"])
    return resources

@router.get("/test")
async def get_test(test_id: str, test_type: str = "pretest"):
    collection = pretests_collection if test_type == "pretest" else tests_collection
    test_data = await collection.find_one({"test_id": test_id})
    if not test_data:
        raise HTTPException(status_code=404, detail="Test not found")
    
    questions = test_data["questions"]
    for q in questions:
        if "correct_answer" in q:
            del q["correct_answer"]
            
    return {"test_id": test_id, "questions": questions}

@router.post("/submit-test")
async def submit_test(submit_data: TestSubmit):
    path_data = await learning_paths_collection.find_one({"path_id": submit_data.path_id})
    if not path_data:
        raise HTTPException(status_code=404, detail="Path not found")
        
    collection = pretests_collection if submit_data.test_type == "pretest" else tests_collection
    test_id = None
    for m in path_data["milestones"]:
        if m["name"] == submit_data.milestone_name:
            test_id = m["pretest_id"] if submit_data.test_type == "pretest" else m["test_id"]
            break
            
    if not test_id:
        raise HTTPException(status_code=404, detail="Test ID not found in milestone")
        
    test_data = await collection.find_one({"test_id": test_id})
    if not test_data:
        raise HTTPException(status_code=404, detail="Test data not found")
        
    correct_count = 0
    total_qs = len(test_data["questions"])
    
    for i, q in enumerate(test_data["questions"]):
        if i < len(submit_data.answers) and submit_data.answers[i] == q["correct_answer"]:
            correct_count += 1
            
    stars = calculate_stars(correct_count, total_qs)
    passed = correct_count >= (total_qs * 0.8)
    
    for m in path_data["milestones"]:
        if m["name"] == submit_data.milestone_name:
            if submit_data.test_type == "fulltest":
                if passed:
                    m["test_passed"] = True
                    m["stars"] = stars
                    m["completed"] = True
                
    await learning_paths_collection.update_one({"path_id": submit_data.path_id}, {"$set": {"milestones": path_data["milestones"]}})
    
    return {"score": correct_count, "total": total_qs, "stars": stars, "passed": passed}

@router.post("/generate-full-test")
async def generate_full_test_endpoint(path_id: str, milestone_name: str):
    path_data = await learning_paths_collection.find_one({"path_id": path_id})
    if not path_data:
        raise HTTPException(status_code=404, detail="Path not found")
        
    qs = llm_client.generate_full_test(milestone_name, path_data["user_target"], path_data["user_skill_before"], path_data["user_objective"])
    test_id = str(uuid.uuid4())
    await tests_collection.insert_one({"test_id": test_id, "milestone_name": milestone_name, "questions": qs})
    
    for m in path_data["milestones"]:
        if m["name"] == milestone_name:
            m["test_id"] = test_id
            break
            
    await learning_paths_collection.update_one({"path_id": path_id}, {"$set": {"milestones": path_data["milestones"]}})
    return {"test_id": test_id}
