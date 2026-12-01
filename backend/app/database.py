"""Database engine, session provider, and idempotent demo data seeding."""

from collections.abc import Generator
from datetime import UTC, datetime, timedelta

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker

from app.config import settings
from app.models import Base, InterviewSlot, Task, User

engine = create_engine(settings.database_url, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)


def get_db() -> Generator[Session, None, None]:
    """Yield a transactional SQLAlchemy session per request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """Create tables and populate initial demo records when empty."""
    from app.auth import hash_password

    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        _seed_demo_user(db, hash_password("Password123!"))
        _seed_tasks(db)
        _seed_slots(db)
        db.commit()


def _seed_demo_user(db: Session, password_hash: str) -> None:
    exists = db.scalar(select(User.id).where(User.email == "student@qa-sandbox.dev"))
    if exists is not None:
        return
    db.add(
        User(
            email="student@qa-sandbox.dev",
            name="Demo Student",
            password_hash=password_hash,
            subscription_status="free",
        )
    )


def _seed_tasks(db: Session) -> None:
    if db.scalar(select(Task.id).limit(1)) is not None:
        return
    tasks = [
        Task(
            title="HTTP код при дубликате ресурса",
            category="qa",
            difficulty="easy",
            description="Какой HTTP статус-код корректно возвращать при попытке создать пользователя с уже существующим email?",
            hint="Число из серии 4xx (Conflict)",
            expected_answer="409",
        ),
        Task(
            title="Граничные значения для поля 8..64 символов",
            category="qa",
            difficulty="medium",
            description="Укажите минимальное невалидное значение (чуть ниже нижней границы) для длины пароля от 8 до 64 символов.",
            hint="Целое число",
            expected_answer="7",
        ),
        Task(
            title="Сортировка в SQL",
            category="sql",
            difficulty="easy",
            description="Какое ключевое слово SQL задаёт сортировку результата запроса по убыванию?",
            hint="Четыре латинские буквы",
            expected_answer="DESC",
        ),
        Task(
            title="Уникальные строки в SQL",
            category="sql",
            difficulty="medium",
            description="Какое ключевое слово после SELECT оставляет только уникальные значения столбца?",
            hint="Слово на букву D",
            expected_answer="DISTINCT",
        ),
        Task(
            title="Тип для изменяемой последовательности в Python",
            category="python",
            difficulty="easy",
            description="Как в Python называется встроенный изменяемый упорядоченный тип коллекции (например, [1, 2, 3])?",
            hint="Четыре буквы на английском",
            expected_answer="list",
        ),
        Task(
            title="Параллельный запуск в pytest",
            category="python",
            difficulty="medium",
            description="Какой плагин pytest используется для параллельного прогона тестов на нескольких воркерах?",
            hint="pytest-...",
            expected_answer="pytest-xdist",
        ),
    ]
    db.add_all(tasks)


def _seed_slots(db: Session) -> None:
    if db.scalar(select(InterviewSlot.id).limit(1)) is not None:
        return
    now = datetime.now(UTC).replace(minute=0, second=0, microsecond=0)
    slots = [
        InterviewSlot(
            mentor_name="Анна Петрова",
            topic="QA Manual: тест-дизайн и баг-репорты",
            starts_at=now + timedelta(days=1, hours=2),
            status="available",
        ),
        InterviewSlot(
            mentor_name="Дмитрий Соколов",
            topic="SQL и тестирование REST API",
            starts_at=now + timedelta(days=2, hours=4),
            status="available",
        ),
        InterviewSlot(
            mentor_name="Елена Смирнова",
            topic="Python + Playwright: разбор автотестов",
            starts_at=now + timedelta(days=3, hours=3),
            status="available",
        ),
        InterviewSlot(
            mentor_name="Илья Волков",
            topic="Скрининг-интервью QA Intern",
            starts_at=now + timedelta(days=5, hours=1),
            status="available",
        ),
        InterviewSlot(
            mentor_name="Архивный слот (в прошлом)",
            topic="Негативный сценарий: запись на прошедшую дату",
            starts_at=now - timedelta(days=1),
            status="available",
        ),
    ]
    db.add_all(slots)
