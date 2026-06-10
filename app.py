from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify
from pymongo import MongoClient
import re, bcrypt, os
from functools import wraps
from datetime import timedelta
import cv2
import numpy as np
from paddleocr import PaddleOCR
from googletrans import Translator
from nlp_engine import NLPEngine
from ebc_db_handler import EBCDatabaseHandler
from pan_db_handler import PANDatabaseHandler
from pmkisan_db_handler import PMKisanDatabaseHandler
from udyam_db_handler import UdyamDatabaseHandler
from gate_db_handler import GATEDatabaseHandler


translator = Translator()

app = Flask(__name__)
app.secret_key = os.environ.get("FLASK_SECRET", "replace_this_with_strong_secret")
app.permanent_session_lifetime = timedelta(days=7)

# MongoDB connection - update MONGO_URI environment variable or change here
MONGO_URI = os.environ.get("MONGO_URI", "mongodb://localhost:27017/")
client = MongoClient(MONGO_URI)
db = client['ai_voice_forms_db']

users_col = db['users']
submissions_col = db['submissions']  # store all form submissions with form_type field
ebc_handler = EBCDatabaseHandler()
pan_handler = PANDatabaseHandler()
pmkisan_handler = PMKisanDatabaseHandler()
udyam_handler = UdyamDatabaseHandler()
gate_handler = GATEDatabaseHandler()

# ===============================
# OCR ENGINE
# ===============================
ocr_engine = PaddleOCR(
    use_angle_cls=False,
    lang='en',
    use_gpu=False,
    show_log=False
)

# Helpers
def is_valid_mobile(mobile):
    return re.fullmatch(r"[6-9]\d{9}", mobile) is not None

def is_valid_aadhaar(aadhaar):
    return re.fullmatch(r"\d{12}", aadhaar) is not None

def strong_password(password):
    # at least 8 chars, upper, lower, digit, special
    return (len(password) >= 8 and
            re.search(r"[A-Z]", password) and
            re.search(r"[a-z]", password) and
            re.search(r"\d", password) and
            re.search(r"[^\w\s]", password))

def login_required(f):
    @wraps(f)
    def wrapped(*args, **kwargs):
        if 'mobile' not in session:
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    return wrapped


def preprocess_image_bytes(file_bytes):
    nparr = np.frombuffer(file_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray = cv2.bilateralFilter(gray, 9, 75, 75)

    thresh = cv2.adaptiveThreshold(
        gray, 255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY, 31, 2
    )
    return thresh


def extract_text_from_bytes(file_bytes):
    img = preprocess_image_bytes(file_bytes)
    result = ocr_engine.ocr(img)

    lines = []
    for block in result or []:
        for word in block:
            lines.append(word[1][0])

    return " ".join(lines)


def extract_fields(text):
    data = {}

    import re
    data["full_name"] = None
    name_match = re.findall(r'\b[A-Z][a-z]+(?:\s[A-Z][a-z]+){1,2}\b', text)
    if name_match:
        data["full_name"] = name_match[0]

    pan = re.search(r'\b[A-Z]{5}[0-9]{4}[A-Z]\b', text)
    aadhaar = re.search(r'\b\d{4}\s?\d{4}\s?\d{4}\b', text)
    dob = re.search(r'\b\d{2}/\d{2}/\d{4}\b', text)

    if pan: data["pan"] = pan.group()
    if aadhaar: data["aadhaar"] = aadhaar.group().replace(" ", "")
    if dob: data["dob"] = dob.group()

    if re.search(r'\b(MALE|BOY|MAN|PURUSH)\b', text, re.I):
        data["gender"] = "Male"
    elif re.search(r'\b(FEMALE|GIRL|WOMAN|MAHILA)\b', text, re.I):
        data["gender"] = "Female"

    return data

def translate_to_english(data):
    """
    Recursively translates string values in data (dict or list) to English.
    """
    if isinstance(data, dict):
        new_dict = {}
        for k, v in data.items():
            new_dict[k] = translate_to_english(v)
        return new_dict
    elif isinstance(data, list):
        return [translate_to_english(item) for item in data]
    elif isinstance(data, str) and data.strip():
        # Skip translation for common non-translatable fields/patterns
        if re.match(r'^\d+$', data) or re.match(r'^\d{4}-\d{2}-\d{2}$', data):
            return data
        
        try:
            detected = translator.detect(data).lang
            if detected != 'en':
                return translator.translate(data, src=detected, dest='en').text
            return data
        except Exception:
            return data
    else:
        return data

# Routes
@app.route('/')
def home():
    if 'mobile' in session:
        return redirect(url_for('index'))
    return redirect(url_for('login'))

@app.route('/register', methods=['GET','POST'])
def register():
    if request.method == 'POST':
        data = request.form.to_dict()
        fullname = data.get('fullname','').strip()
        mobile = data.get('mobile','').strip()
        aadhaar = data.get('aadhaar','').strip()
        address = data.get('address','').strip()
        password = data.get('password','')
        confirm = data.get('confirm','')

        # Basic validations
        if not fullname or len(fullname) < 3:
            flash("Enter a valid full name", "error"); return redirect(url_for('register'))
        if not is_valid_mobile(mobile):
            flash("Enter a valid Indian mobile number (10 digits, starts 6-9)", "error"); return redirect(url_for('register'))
        if not is_valid_aadhaar(aadhaar):
            flash("Enter a valid 12-digit Aadhaar number", "error"); return redirect(url_for('register'))
        # Multi-lang password error messages
        lang = data.get('lang', 'en')
        pass_errs = {
            "en": "Password must be at least 8 chars, include upper, lower, digit and special char",
            "hi": "पासवर्ड कम से कम 8 वर्णों का होना चाहिए, जिसमें बड़े, छोटे, अंक और विशेष वर्ण शामिल हों",
            "mr": "पासवर्ड किमान 8 अक्षरांचा असावा, त्यात मोठी, लहान अक्षरे, अंक आणि विशेष चिन्ह असावे"
        }
        pass_msg = pass_errs.get(lang, pass_errs["en"])

        if password != confirm:
            flash("Passwords do not match", "error"); return redirect(url_for('register'))
        if not strong_password(password):
            flash(pass_msg, "error"); return redirect(url_for('register'))

        # check duplicate
        if users_col.find_one({"mobile": mobile}):
            flash("Mobile number already registered. Use login.", "error"); return redirect(url_for('register'))

        # store
        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        user_doc = {
            "fullname": fullname,
            "mobile": mobile,
            "aadhaar": aadhaar,
            "address": address,
            "password": hashed,
        }
        users_col.insert_one(user_doc)
        flash("Registration successful. Please login.", "success")
        return redirect(url_for('login'))

    return render_template('register.html')

@app.route('/login', methods=['GET','POST'])
def login():
    if request.method == 'POST':
        mobile = request.form.get('mobile','').strip()
        password = request.form.get('password','')
        if not is_valid_mobile(mobile):
            flash("Enter valid mobile", "error"); return redirect(url_for('login'))

        user = users_col.find_one({"mobile": mobile})
        if not user:
            flash("User not found", "error"); return redirect(url_for('login'))

        if bcrypt.checkpw(password.encode('utf-8'), user['password']):
            session.permanent = True
            session['mobile'] = mobile
            session['fullname'] = user.get('fullname', '')
            flash("Login successful", "success")
            return redirect(url_for('index'))
        else:
            flash("Invalid credentials", "error"); return redirect(url_for('login'))

    return render_template('login.html')

@app.route('/logout')
def logout():
    session.clear()
    flash("Logged out", "info")
    return redirect(url_for('login'))

@app.route('/index')
@login_required
def index():
    # list of forms
    forms = [
        {"id":"pan49a","title":"PAN 49A Form","path":"pan.html"},
        {"id":"ebc_reg","title":"EBC Registration","path":"ebc.html"},
        {"id":"pmkisan","title":"PM-Kisan Enrollment","path":"pmkisan.html"},
        {"id":"udyam_reg","title":"Udyam Registration","path":"udyam.html"},
        {"id":"gate_reg","title":"GATE Registration","path":"gate.html"},
    ]
    
    mobile = session.get('mobile')
    collections = [
        ('ebc_reg', db['ebc_submissions']),
        ('pan49a', db['pan_submissions']),
        ('pmkisan', db['pmkisan_submissions']),
        ('udyam_reg', db['udyam_submissions']),
        ('gate_reg', db['gate_submissions']),
        ('other', db['submissions'])
    ]
    all_subs = []
    for form_name, col in collections:
        subs = list(col.find({"submitted_by": mobile}))
        for s in subs:
            s['display_name'] = form_name
            all_subs.append(s)
            
    import datetime
    all_subs.sort(key=lambda x: x.get('submitted_at') or datetime.datetime.min, reverse=True)
    recent_submissions = all_subs[:10]
    
    return render_template('index.html', forms=forms, recent_submissions=recent_submissions)

@app.route('/submit_form/<form_name>', methods=['POST'])
@login_required
def submit_form(form_name):
    # This route now acts as a dispatcher to specific handlers if they exist
    if form_name == 'ebc_reg':
        return submit_ebc()
    elif form_name == 'pan49a':
        return submit_pan()
    elif form_name == 'pmkisan':
        return submit_pmkisan()
    elif form_name == 'udyam_reg':
        return submit_udyam()
    elif form_name == 'gate_reg':
        # Specific handler for GATE
        data = request.form.to_dict()
        files = request.files
        translated_data = translate_to_english(data)
        submitted_by = session.get('mobile')
        try:
            submission_id = gate_handler.save_submission(translated_data, files, submitted_by)
            return jsonify({
                "status": "success",
                "message": "GATE Registration submitted successfully",
                "submission_id": submission_id
            }), 200
        except Exception as e:
            return jsonify({"status": "error", "message": str(e)}), 500

    # Fallback for any other forms (legacy behavior)
    if request.is_json:
        payload = request.get_json() or {}
    else:
        payload = request.form.to_dict()
        if request.files:
            upload_dir = 'uploads'
            if not os.path.exists(upload_dir): os.makedirs(upload_dir)
            for key, file in request.files.items():
                if file and file.filename:
                    import werkzeug
                    safe_name = werkzeug.utils.secure_filename(file.filename)
                    fname = f"{form_name}_{session.get('mobile')}_{safe_name}"
                    file.save(os.path.join(upload_dir, fname))
                    payload[key] = fname

    payload = translate_to_english(payload)
    payload['form_name'] = form_name
    payload['submitted_by'] = session.get('mobile')
    payload['submitted_at'] = __import__('datetime').datetime.utcnow()

    submissions_col.insert_one(payload)

    return jsonify({
        "status": "success",
        "message": "Form saved successfully",
        "id": str(payload.get('_id', ''))
    }), 200

@app.route('/submit_ebc', methods=['POST'])
@login_required
def submit_ebc():
    # Since it might contain files, we use request.form and request.files
    data = request.form.to_dict()
    files = request.files
    
    # Translate form data to English
    translated_data = translate_to_english(data)
    
    submitted_by = session.get('mobile')
    
    try:
        submission_id = ebc_handler.save_submission(translated_data, files, submitted_by)
        return jsonify({
            "status": "success",
            "message": "EBC form submitted successfully",
            "submission_id": submission_id
        }), 200
    except Exception as e:
        return jsonify({
            "status": "error",
            "message": str(e)
        }), 500


@app.route('/submit_pan', methods=['POST'])
@login_required
def submit_pan():
    data = request.form.to_dict()
    files = request.files
    translated_data = translate_to_english(data)
    submitted_by = session.get('mobile')
    try:
        submission_id = pan_handler.save_submission(translated_data, files, submitted_by)
        return jsonify({
            "status": "success",
            "message": "PAN Application submitted successfully",
            "submission_id": submission_id
        }), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/submit_udyam', methods=['POST'])
@login_required
def submit_udyam():
    data = request.form.to_dict()
    files = request.files
    translated_data = translate_to_english(data)
    submitted_by = session.get('mobile')
    try:
        submission_id = udyam_handler.save_submission(translated_data, files, submitted_by)
        return jsonify({
            "status": "success", 
            "message": "Udyam Registration submitted successfully",
            "submission_id": submission_id
        }), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/submit_pmkisan', methods=['POST'])
@login_required
def submit_pmkisan():
    raw_data = request.form.to_dict(flat=False)
    data = {}
    for k, v in raw_data.items():
        if k.endswith('[]') or len(v) > 1:
            data[k] = v
        else:
            data[k] = v[0]
            
    files = request.files
    translated_data = translate_to_english(data)
    submitted_by = session.get('mobile')
    try:
        submission_id = pmkisan_handler.save_submission(translated_data, files, submitted_by)
        return jsonify({
            "status": "success",
            "message": "PM-Kisan Enrollment submitted successfully",
            "submission_id": submission_id
        }), 200
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

# For retrieving submissions (admin use) - not protected for demo; in prod protect properly

@app.route('/submissions')
@login_required
def submissions():
    items = list(submissions_col.find({"submitted_by": session.get('mobile')}).sort("submitted_at", -1).limit(100))
    for it in items:
        it['_id'] = str(it['_id'])
    return jsonify(items)

@app.route('/api/ocr', methods=['POST'])
@login_required
def ocr_api():
    if 'image' not in request.files:
        return jsonify({"error": "No image uploaded"}), 400

    target_lang = request.form.get("target_lang", "en")
    img_file = request.files['image']
    text = extract_text_from_bytes(img_file.read())
    fields = extract_fields(text)

    # 🔹 If target language is Hindi/Marathi, translate relevant fields
    if target_lang in ['hi', 'mr']:
        # Fields to translate
        translatable = ['full_name', 'gender']
        for key in translatable:
            val = fields.get(key)
            if val and isinstance(val, str):
                try:
                    # Use the existing translator instance
                    translated = translator.translate(val, src='en', dest=target_lang).text
                    fields[key] = translated
                except Exception as e:
                    print(f"OCR Translate Error for {key}: {e}")

    # SAVE IN SESSION
    session['ocr_data'] = fields

    return jsonify(fields)

@app.route("/translate", methods=["POST"])
def translate_api():
    data = request.json or {}
    text = data.get("q", "")
    text_list = data.get("q_list", [])
    target = data.get("target", "en")

    if target == "en":
        if text_list: return jsonify({"translatedList": text_list})
        return jsonify({"translatedText": text})

    # Helper to translate a batch
    def translate_batch_internal(items, dest_lang):
        try:
            # instantiate fresh to avoid timeouts
            t = Translator() 
            results = t.translate(items, dest=dest_lang)
            if isinstance(results, list):
                return [r.text for r in results]
            return [results.text]
        except Exception as e:
            print(f"Batch trans error: {e}")
            return None

    # Handle batch translation
    if text_list:
        translated_final = []
        # Chunking to avoid URL length issues (e.g. 20 items at a time)
        chunk_size = 20
        failed = False
        
        for i in range(0, len(text_list), chunk_size):
            chunk = text_list[i:i+chunk_size]
            res = translate_batch_internal(chunk, target)
            if res:
                translated_final.extend(res)
            else:
                # Fallback to item-by-item loop for this chunk
                print("Falling back to single item translation loop for chunk")
                t_fallback = Translator()
                for item in chunk:
                    try:
                        translated_final.append(t_fallback.translate(item, dest=target).text)
                    except:
                        translated_final.append(item)
        
        return jsonify({"translatedList": translated_final})

    # Handle single text
    if not text:
        return jsonify({"translatedText": ""})

    try:
        t = Translator()
        translated = t.translate(text, dest=target).text
        return jsonify({"translatedText": translated})
    except Exception as e:
        print(f"Single trans error: {e}")
        return jsonify({"translatedText": text})

# add at top-level routes for the form pages:
@app.route('/pan.html')
@login_required
def pan49a_page():
    user_data = {}
    current_user = users_col.find_one({"mobile": session.get('mobile')})
    if current_user:
        user_data = {
            "first_name": "",
            "middle_name": "",
            "last_name": "",
            "fullname": current_user.get("fullname", ""),
            "mobile": current_user.get("mobile", ""),
            "aadhaar": current_user.get("aadhaar", ""),
        }
        # Try splitting fullname into parts for PAN fields
        parts = current_user.get("fullname", "").strip().split(' ')
        if len(parts) == 1:
            user_data["first_name"] = parts[0]
            user_data["last_name"] = ""
        elif len(parts) > 1:
            user_data["first_name"] = parts[0]
            user_data["last_name"] = parts[-1]
            if len(parts) > 2:
                user_data["middle_name"] = " ".join(parts[1:-1])
                
    return render_template('pan.html', user_data=user_data)
@app.route('/ebc.html')
@login_required
def ebc_page():
    user_data = {}
    current_user = users_col.find_one({"mobile": session.get('mobile')})
    if current_user:
        user_data = {
            "full_name": current_user.get("fullname", ""),
            "mobile": current_user.get("mobile", ""),
            "aadhaar": current_user.get("aadhaar", ""),
            "perm_addr1": current_user.get("address", "")
        }
    return render_template('ebc.html', user_data=user_data)
@app.route('/pmkisan.html')
@login_required
def pmkisan_page():
    user_data = {}
    current_user = users_col.find_one({"mobile": session.get('mobile')})
    if current_user:
        user_data = {
            "full_name": current_user.get("fullname", ""),
            "mobile": current_user.get("mobile", ""),
            "aadhaar": current_user.get("aadhaar", ""),
            "address": current_user.get("address", "")
        }
    return render_template('pmkisan.html', user_data=user_data)

@app.route('/udyam.html')
@login_required
def udyam_page():
    user_data = {}
    current_user = users_col.find_one({"mobile": session.get('mobile')})
    if current_user:
        user_data = {
            "full_name": current_user.get("fullname", ""),
            "mobile": current_user.get("mobile", ""),
            "aadhaar": current_user.get("aadhaar", ""),
            "address": current_user.get("address", "")
        }
    return render_template('udyam.html', user_data=user_data)

@app.route('/gate.html')
@login_required
def gate_page():
    user_data = {}
    current_user = users_col.find_one({"mobile": session.get('mobile')})
    if current_user:
        user_data = {
            "full_name": current_user.get("fullname", ""),
            "mobile": current_user.get("mobile", ""),
            "aadhaar": current_user.get("aadhaar", ""),
            "address": current_user.get("address", "")
        }
    return render_template('gate.html', user_data=user_data)

@app.route('/api/extract-nlp', methods=['POST'])
def extract_nlp_api():
    data = request.json or {}
    text = data.get("text", "")
    field_id = data.get("field_id", "")
    field_name = data.get("field_name", "")
    field_type = data.get("field_type", "")
    target_lang = data.get("target_lang", "en")
    label = data.get("label", "")
    
    print(f"DEBUG: Input Text: '{text}', Field ID: '{field_id}', Target Lang: '{target_lang}', Label: '{label}'")
    
    extracted = NLPEngine.extract(text, field_id, field_name, field_type, target_lang, label)
    
    print(f"DEBUG: Extracted: '{extracted}'")
    
    return jsonify({
        "status": "success",
        "original": text,
        "extracted": extracted
    })

# NLP Test Page (no login required for testing)
@app.route('/nlp_test.html')
def nlp_test_page(): return render_template('nlp_test.html')

# ===============================
# AADHAAR OTP & BANK API (DEMO)
# ===============================

@app.route('/api/send-aadhaar-otp', methods=['POST'])
@login_required
def send_aadhaar_otp():
    data = request.json or {}
    aadhaar = data.get('aadhaar')
    if not aadhaar or len(aadhaar) != 12:
        return jsonify({"status": "error", "message": "Invalid Aadhaar"}), 400
    
    # Generate a random 6-digit OTP
    import random
    otp = str(random.randint(100000, 999999))
    session['aadhaar_otp'] = otp 
    return jsonify({"status": "success", "message": f"OTP sent to registered mobile number (Demo: {otp})"})

@app.route('/api/verify-aadhaar-otp', methods=['POST'])
@login_required
def verify_aadhaar_otp():
    data = request.json or {}
    otp = data.get('otp')
    if otp and otp == session.get('aadhaar_otp'):
        return jsonify({"status": "success", "message": "Aadhaar verified successfully"})
    return jsonify({"status": "error", "message": "Invalid OTP"}), 400

@app.route('/api/bank-details', methods=['GET'])
@login_required
def get_bank_details():
    raw_ifsc = request.args.get('ifsc', '')
    ifsc = NLPEngine.transliterate_to_latin(raw_ifsc).upper().replace(" ", "")
    # Basic mock lookup for demo
    banks = {
        "SBIN0001234": "State Bank of India",
        "HDFC0000567": "HDFC Bank",
        "ICIC0001111": "ICICI Bank",
        "BKID0009999": "Bank of India",
        "BARB0MAINXX": "Bank of Baroda"
    }
    bank_name = banks.get(ifsc, "Unknown Bank (IFSC not in demo)")
    return jsonify({"status": "success", "bank_name": bank_name})


@app.route('/api/reset-password', methods=['POST'])
def reset_password():
    data = request.json or {}
    mobile = data.get('mobile')
    old_password = data.get('old_password')
    new_password = data.get('new_password')
    
    if not mobile or not is_valid_mobile(mobile):
        return jsonify({"status": "error", "message": "Invalid mobile number"}), 400
        
    user = users_col.find_one({"mobile": mobile})
    if not user:
        return jsonify({"status": "error", "message": "User not found"}), 404
        
    if not old_password or not new_password:
        return jsonify({"status": "error", "message": "Old and new password required"}), 400

    if not bcrypt.checkpw(old_password.encode('utf-8'), user['password']):
        return jsonify({"status": "error", "message": "Incorrect old password"}), 401

    if not strong_password(new_password):
        return jsonify({"status": "error", "message": "New password must be at least 8 chars, include upper, lower, digit and special char"}), 400
    
    hashed = bcrypt.hashpw(new_password.encode('utf-8'), bcrypt.gensalt())
    users_col.update_one({"mobile": mobile}, {"$set": {"password": hashed}})
    
    return jsonify({"status": "success", "message": "Password changed successfully"})

if __name__ == '__main__':
    app.run(debug=True)
# touch to restart

# touch to restart 2
