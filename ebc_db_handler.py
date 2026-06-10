import os
from datetime import datetime
from pymongo import MongoClient
from bson.objectid import ObjectId

class EBCDatabaseHandler:
    def __init__(self, mongo_uri=None, db_name="ai_voice_forms_db"):
        if mongo_uri is None:
            mongo_uri = os.environ.get("MONGO_URI", "mongodb://localhost:27017/")
        
        self.client = MongoClient(mongo_uri)
        self.db = self.client[db_name]
        self.collection = self.db['ebc_submissions']
        self.upload_dir = 'uploads'
        
        if not os.path.exists(self.upload_dir):
            os.makedirs(self.upload_dir)

    def save_submission(self, form_data, files=None, submitted_by=None):
        """
        Saves EBC form submission and handles file uploads.
        """
        document = dict(form_data)
        document['form_type'] = 'ebc'
        document['submitted_by'] = submitted_by
        document['submitted_at'] = datetime.utcnow()

        # Handle file uploads
        if files:
            for field_name, file in files.items():
                if file and file.filename:
                    # Create a safe filename
                    filename = f"ebc_{submitted_by}_{datetime.now().strftime('%Y%m%d%H%M%S')}_{file.filename}"
                    file_path = os.path.join(self.upload_dir, filename)
                    file.save(file_path)
                    document[field_name] = filename # Store filename or path

        result = self.collection.insert_one(document)
        return str(result.inserted_id)

    def get_submissions(self, mobile=None):
        """
        Retrieves submissions, optionally filtered by mobile number.
        """
        query = {}
        if mobile:
            query['submitted_by'] = mobile
            
        submissions = list(self.collection.find(query).sort("submitted_at", -1))
        for sub in submissions:
            sub['_id'] = str(sub['_id'])
        return submissions
