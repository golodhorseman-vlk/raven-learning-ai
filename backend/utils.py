def calculate_stars(score: int, total: int) -> int:
    if total == 0: return 0
    ratio = score / total
    if ratio >= 1.0:
        return 3
    elif ratio >= 0.9:
        return 2
    elif ratio >= 0.8:
        return 1
    return 0

def evaluate_dsst(score_percent: float) -> str:
    if score_percent >= 0.75:
        return "Отлично"
    elif score_percent >= 0.50:
        return "Хорошо"
    elif score_percent >= 0.25:
        return "Удовлетворительно"
    else:
        return "Неудовлетворительно"

def evaluate_persist(score_percent: float) -> str:
    if score_percent >= 0.75:
        return "Отлично"
    elif score_percent >= 0.50:
        return "Хорошо"
    elif score_percent >= 0.25:
        return "Удовлетворительно"
    else:
        return "Неудовлетворительно"
