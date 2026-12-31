
import os
import httpx

from langchain_core.tools import tool
from langchain_core.runnables import RunnableConfig


BACKEND_URL = os.getenv(
    "BACKEND_URL",
    "http://127.0.0.1:5000"
)

ORGANIX_SERVICE_KEY = os.getenv("ORGANIX_SERVICE_KEY")


@tool
def create_task(
    title: str,
    due_date: str,
    description: str = "",
    priority: str = "medium",
    config: RunnableConfig = None
) -> str:
    """
    Create a task for the authenticated Organix user.

    Args:
        title: Short title of the task.
        due_date: Due date in ISO 8601 format.
        description: Additional task details.
        priority: Task priority: low, medium or high.
    """

    configurable = (config or {}).get("configurable", {})
    auth_cookie = configurable.get("auth_cookie")

    if not auth_cookie:
        return "Task creation failed: Authentication context is missing."

    if not ORGANIX_SERVICE_KEY:
        return "Task creation failed: Service authentication is not configured."

    payload = {
        "title": title,
        "description": description,
        "dueDate": due_date,
        "priority": priority
    }

    try:
        with httpx.Client(timeout=15) as client:
            response = client.post(
                f"{BACKEND_URL}/api/tasks/ai",
                json=payload,
                headers={
                    "Cookie": auth_cookie,
                    "X-Organix-Service-Key": ORGANIX_SERVICE_KEY
                }
            )

            response.raise_for_status()

            task = response.json()["task"]

            return (
                f"Task created successfully: {task['title']}. "
                f"Due date: {task['dueDate']}. "
                f"Priority: {task['priority']}."
            )

    except httpx.HTTPStatusError as error:
        print("Backend status:", error.response.status_code)
        print("Backend response:", error.response.text)

        return (
        f"Task creation failed: HTTP "
        f"{error.response.status_code}. "
        f"Details: {error.response.text}"
    )
    except httpx.RequestError:
        return "Task creation failed: Could not connect to the backend."
