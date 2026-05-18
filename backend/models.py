from pydantic import BaseModel, Field
from typing import List, Optional

class UserInput(BaseModel):
    prompt: str

class ExtractedTags(BaseModel):
    user_target: str
    user_skill_before: str
    user_time: str
    user_objective: str

class MilestoneItem(BaseModel):
    name: str
    pretest_id: Optional[str] = None
    test_id: Optional[str] = None
    resources_ids: List[str] = []
    completed: bool = False
    stars: int = 0
    test_passed: bool = False

class LearningPathCreate(BaseModel):
    user_id: str
    user_target: str
    user_skill_before: str
    user_time: str
    user_objective: str

class LearningPath(BaseModel):
    path_id: str
    user_id: str
    user_target: str
    user_skill_before: str
    user_time: str
    user_objective: str
    user_adapt: str = "Хорошо"
    user_persist: str = "Удовлетворительно"
    milestones: List[MilestoneItem] = []
    status: str = "active"
    deleted: bool = False

class Question(BaseModel):
    text: str
    options: List[str]
    correct_answer: str

class TestModel(BaseModel):
    test_id: str
    milestone_name: str
    questions: List[Question]

class ResourceModel(BaseModel):
    resource_id: str
    milestone_name: str
    title: str
    link: str
    description: str
    estimated_time: str
    
class TestSubmit(BaseModel):
    path_id: str
    milestone_name: str
    answers: List[str] # List of selected options
    test_type: str # "pretest" or "fulltest"
