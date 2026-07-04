import os
import json
import uuid
import time
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("database")

class Collection:
    """Mock MongoDB Collection interface using local JSON files."""
    def __init__(self, file_path):
        self.file_path = file_path
        self._ensure_file()

    def _ensure_file(self):
        os.makedirs(os.path.dirname(self.file_path), exist_ok=True)
        if not os.path.exists(self.file_path):
            with open(self.file_path, 'w', encoding='utf-8') as f:
                json.dump([], f)

    def _read(self):
        try:
            with open(self.file_path, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            logger.error(f"Error reading local JSON db: {e}")
            return []

    def _write(self, data):
        try:
            with open(self.file_path, 'w', encoding='utf-8') as f:
                json.dump(data, f, indent=2, default=str)
        except Exception as e:
            logger.error(f"Error writing to local JSON db: {e}")

    def _match(self, item, query):
        if not query:
            return True
        for k, v in query.items():
            if k == '_id' and isinstance(v, dict) and '$in' in v:
                if item.get('_id') not in v['$in']:
                    return False
                continue
            if item.get(k) != v:
                return False
        return True

    def find_one(self, query=None):
        query = query or {}
        data = self._read()
        for item in data:
            if self._match(item, query):
                return item
        return None

    def find(self, query=None):
        query = query or {}
        data = self._read()
        return [item for item in data if self._match(item, query)]

    def insert_one(self, doc):
        data = self._read()
        if '_id' not in doc:
            doc['_id'] = str(uuid.uuid4())
        data.append(doc)
        self._write(data)
        class InsertResult:
            def __init__(self, inserted_id):
                self.inserted_id = inserted_id
        return InsertResult(doc['_id'])

    def update_one(self, query, update):
        data = self._read()
        matched = False
        for item in data:
            if self._match(item, query):
                matched = True
                if '$set' in update:
                    for k, v in update['$set'].items():
                        item[k] = v
                break
        if matched:
            self._write(data)
        class UpdateResult:
            def __init__(self, matched_count):
                self.matched_count = 1 if matched_count else 0
        return UpdateResult(matched)

    def delete_many(self, query):
        data = self._read()
        original_len = len(data)
        data = [item for item in data if not self._match(item, query)]
        self._write(data)
        class DeleteResult:
            def __init__(self, deleted_count):
                self.deleted_count = deleted_count
        return DeleteResult(original_len - len(data))


class LocalJSONDatabase:
    """Seamless local JSON document database fallback."""
    def __init__(self, data_dir):
        self.data_dir = data_dir
        self.users = Collection(os.path.join(data_dir, 'users.json'))
        self.jobs = Collection(os.path.join(data_dir, 'jobs.json'))
        self.candidates = Collection(os.path.join(data_dir, 'candidates.json'))
        logger.info(f"Initialized Local JSON Document Database in {data_dir}")


def get_db():
    """
    Connect to MongoDB if available, otherwise fallback seamlessly to local JSON database.
    """
    mongo_uri = os.environ.get("MONGO_URI", "mongodb://localhost:27017/ai_resume_screener")
    db_mode = os.environ.get("DB_MODE", "auto")

    if db_mode.lower() == "mongodb" or db_mode.lower() == "auto":
        try:
            from pymongo import MongoClient
            from pymongo.errors import ConnectionFailure, ServerSelectionTimeoutError

            # Timeout after 1.5 seconds if MongoDB is not running locally
            client = MongoClient(mongo_uri, serverSelectionTimeoutMS=1500)
            # Force server check
            client.admin.command('ping')
            db = client.get_database()
            logger.info("Successfully connected to MongoDB!")
            return db
        except (ImportError, ConnectionFailure, ServerSelectionTimeoutError) as e:
            if db_mode.lower() == "mongodb":
                logger.error(f"Failed to connect to MongoDB as explicitly requested: {e}")
                raise e
            logger.warning("MongoDB client or server unavailable. Seamlesly falling back to local JSON database.")

    # Fallback path inside project
    base_dir = os.path.dirname(os.path.abspath(__file__))
    data_dir = os.path.join(base_dir, 'data')
    return LocalJSONDatabase(data_dir)
