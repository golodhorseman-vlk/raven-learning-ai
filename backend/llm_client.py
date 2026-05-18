import os
import json
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

if GROQ_API_KEY:
    client = Groq(api_key=GROQ_API_KEY)
else:
    client = None

def _call_llm(prompt: str, json_mode: bool = True) -> str:
    if not client:
        return _mock_response(prompt)
        
    try:
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are an AI assistant that ONLY outputs valid JSON. Never output any additional text before or after the JSON."},
                {"role": "user", "content": prompt}
            ],
            response_format={"type": "json_object"} if json_mode else None,
            temperature=0.7,
        )
        return response.choices[0].message.content
    except Exception as e:
        print(f"Error calling Groq API: {e}")
        return _mock_response(prompt)

def extract_tags(prompt_text: str) -> dict:
    prompt = f"""
    Analyze the following user input and extract 4 fields: 
    - user_target: What the user wants to learn.
    - user_skill_before: The user's current skill level or existing knowledge.
    - user_time: The time the user has allocated for learning.
    - user_objective: The user's objective (e.g., learn new, review, advanced). Default to "изучить новое" if not specified.
    
    All values should be in Russian.
    Output ONLY a JSON object with keys: "user_target", "user_skill_before", "user_time", "user_objective".
    
    User Input: "{prompt_text}"
    """
    res = _call_llm(prompt)
    try:
        return json.loads(res)
    except:
        return {"user_target": "Python", "user_skill_before": "Нет", "user_time": "1 месяц", "user_objective": "изучить новое"}

def generate_milestones(skill_before: str, target: str, estimated_time: str) -> list:
    prompt = f"""
    Create a learning path consisting of 4 to 10 milestones for someone wanting to learn '{target}'.
    Current skill level: '{skill_before}'.
    Available time: '{estimated_time}'.
    Output ONLY a JSON object with a key "milestones" containing an array of strings (the milestone names in Russian).
    Do not include times or extra parameters in the milestone names.
    """
    res = _call_llm(prompt)
    try:
        return json.loads(res).get("milestones", [])
    except:
        return ["Основы", "Практика", "Продвинутый уровень", "Финальный проект"]

def generate_pretest(milestone_name: str, target: str, skill_before: str) -> list:
    prompt = f"""
    Create a pre-test of 5 multiple-choice questions for the milestone '{milestone_name}' of a '{target}' learning path (current skill: {skill_before}).
    Output ONLY a JSON object with a key "questions" containing an array of objects. 
    Each object must have:
    - "text": The question text in Russian.
    - "options": An array of exactly 4 strings (options A, B, C, D) in Russian.
    - "correct_answer": The exact string of the correct option.
    """
    res = _call_llm(prompt)
    try:
        return json.loads(res).get("questions", [])
    except:
        return []

def generate_full_test(milestone_name: str, target: str, skill_before: str, objective: str) -> list:
    prompt = f"""
    Create a test of exactly 10 multiple-choice questions for the milestone '{milestone_name}' of a '{target}' learning path.
    User's objective: {objective}, current skill: {skill_before}.
    Output ONLY a JSON object with a key "questions" containing an array of 10 objects.
    Each object must have:
    - "text": The question text in Russian.
    - "options": An array of exactly 4 strings (options A, B, C, D) in Russian.
    - "correct_answer": The exact string of the correct option.
    """
    res = _call_llm(prompt)
    try:
        return json.loads(res).get("questions", [])
    except:
        return []

def generate_resources(milestone_name: str, target: str, skill_before: str, objective: str, adapt: str, persist: str, time_per_milestone: str, pretest_score: int = 0) -> list:
    prompt = f"""
    Generate 3 to 6 learning tasks/resources for the milestone '{milestone_name}' (Target: {target}, Objective: {objective}).
    User's pre-test score for this milestone: {pretest_score}/5. If the score is high (4-5), provide advanced/review materials. If low (0-2), provide beginner/fundamental materials.
    User adaptiveness: {adapt} (affects difficulty of resources). User persistence: {persist} (affects engagement/length of resources).
    
    IMPORTANT TIME CONSTRAINT: The total estimated time for ALL tasks combined MUST BE EXACTLY '{time_per_milestone}'. Distribute this time among the tasks.
    
    Output ONLY a JSON object with a key "tasks" containing an array of objects.
    Each object must have:
    - "title": Resource title (Russian)
    - "link": A relevant URL (e.g., youtube.com, coursera.org)
    - "description": Short description in Russian
    - "estimated_time": Estimated completion time for this task (e.g., "2 дня", "1 неделя")
    """
    res = _call_llm(prompt)
    try:
        return json.loads(res).get("tasks", [])
    except:
        return [
            {"title": f"Введение в {milestone_name}", "link": "https://youtube.com", "description": "Базовое видео", "estimated_time": "1 час"}
        ]

def _mock_response(prompt: str) -> str:
    if "user_target" in prompt:
        return json.dumps({
            "user_target": "Python",
            "user_skill_before": "Нулевой",
            "user_time": "3 месяца",
            "user_objective": "изучить новое"
        }, ensure_ascii=False)
    elif "milestones" in prompt:
        return json.dumps({
            "milestones": [
                "Установка и синтаксис",
                "Типы данных и циклы",
                "Функции и модули",
                "ООП",
                "Работа с файлами и API"
            ]
        }, ensure_ascii=False)
    elif "questions" in prompt and "pre-test" in prompt.lower():
        q = {"text": "Тестовый вопрос пре-теста?", "options": ["А", "Б", "В", "Г"], "correct_answer": "А"}
        return json.dumps({"questions": [q]*5}, ensure_ascii=False)
    elif "questions" in prompt:
        q = {"text": "Тестовый вопрос финального теста?", "options": ["А", "Б", "В", "Г"], "correct_answer": "Б"}
        return json.dumps({"questions": [q]*10}, ensure_ascii=False)
    elif "tasks" in prompt:
        return json.dumps({
            "tasks": [
                {"title": "Видео: Основы", "link": "https://youtube.com", "description": "Короткое обучающее видео", "estimated_time": "2 часа"},
                {"title": "Статья: Практика", "link": "https://habr.com", "description": "Полезная статья", "estimated_time": "1 час"},
            ]
        }, ensure_ascii=False)
    return "{}"
