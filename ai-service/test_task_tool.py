
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / ".env")

from app.tools.task_tools import create_task

print("Tool name:", create_task.name)
print("Tool description:", create_task.description)
print("Tool schema:", create_task.args_schema.model_json_schema())
