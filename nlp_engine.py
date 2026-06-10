import re

class NLPEngine:
    @staticmethod
    def extract(text, field_id="", field_name="", field_type="", target_lang="en", label=""):
        """
        Main extraction function - routes to specific extractors based on field type
        """
        if not text:
            return ""

        # Check for Password Field EARLY to preserve Case Sensitivity
        field_id_lower = (field_id or "").lower()
        field_name_lower = (field_name or "").lower()
        field_type_lower = (field_type or "").lower()

        if ('password' in field_id_lower or 'password' in field_name_lower or \
            'confirm' in field_id_lower or 'confirm' in field_name_lower or \
            field_type_lower == 'password') and \
            'account' not in field_id_lower and 'account' not in field_name_lower:
            return NLPEngine.extract_password(text)

        # Normalize text
        normalized = text.lower().strip()
        
        # 🔹 Convert Devanagari digits to Arabic numerals
        digits_map = { '०':'0', '१':'1', '२':'2', '३':'3', '४':'4', '५':'5', '६':'6', '७':'7', '८':'8', '९':'9' }
        for dv, en in digits_map.items():
            normalized = normalized.replace(dv, en)
        
        field_id = (field_id or "").lower()
        field_name = (field_name or "").lower()
        field_type = (field_type or "").lower()
        target_lang = (target_lang or "en").lower()

        # 🔹 Pre-Cleaning: Remove Punctuation (STT often adds dots/commas)
        # But preserve dots if the field is a decimal/numeric field (e.g. land area, total_land)
        # Also preserve dots for email fields — dots are valid in email addresses
        _is_email_field = (
            field_type_lower == 'email' or
            'email' in field_id_lower or
            'email' in field_name_lower
        )
        _is_decimal_field = field_type_lower == 'number' or any(
            x in field_id_lower or x in field_name_lower
            for x in ['land', 'area', 'income', 'fee', 'amount', 'marks', 'salary',
                       'balance', 'investment', 'total_land', 'land_khasra', 'land_khata',
                       'land_area', 'khasra', 'khata']
        )
        if _is_decimal_field or _is_email_field:
            # Only strip punctuation that is never part of a decimal number or email address
            normalized = re.sub(r'[।\?!\(\)\[\]\{\}]', '', normalized).strip()
        else:
            normalized = re.sub(r'[।\.,\?!\(\)\[\]\{\}]', '', normalized).strip()
        
        # 🔹 COMPREHENSIVE JUNK LIST
        junk = [
            # English Phrases
            r"actually my name is", r"my name is", r"i am", r"i'm", r"this is", r"call me",
            r"my email is", r"my phone is", r"my mobile is", r"my address is",
            r"maya name is", r"maya name", r"my name", r"my", r"maya", 
            r"it is", r"it's", r"the name is", r"the email is", r"the phone is",
            
            # English Field Labels
            r"full name", r"father's name", r"mother's name", r"name", r"email", r"mobile", r"phone", 
            r"address", r"age", r"aadhaar", r"pan", r"income", r"pincode", r"occupation", r"gender",
            r"first name", r"middle name", r"last name", r"surname", r"applicant name",
            r"date of birth", r"nationality", r"category", r"pincode", r"ifsc code", r"account number",
            r"annual income", r"guardian occupation", r"family type", r"physically disabled",
            r"course name", r"course type", r"year of study", r"admission mode", r"fee paid",
            r"last exam passed", r"board university", r"year of passing", r"marks",
            r"hostel name", r"hostel fee", r"bank name", r"branch", r"entrepreneur name",
            r"enterprise name", r"social category", r"specially abled", r"flat number",
            r"building name", r"street area", r"village town city", r"commencement date",
            r"previous registration", r"employment details", r"investment", r"turnover",
            r"gstin", r"farmer type", r"ownership type", r"total land area", r"survey khasra",
            r"khata number", r"area hec", r"identity document", r"id number",
            r"qualifying degree", r"discipline stream", r"gate paper", r"exam city",
            r"printed name", r"citizenship", r"communication address", r"residential address",
            r"office address", r"proof of identity", r"proof of address", r"proof of birth",
            r"source of income", r"representative assessee", r"place", r"date",
            r"survey/khasra no", r"khasra number", r"khasra no", r"khata no", r"khata number",
            r"area hec", r"area in hectares", r"survey details", r"khasra details",
            
            # Hindi Phrases
            r"मेरा नाम", r"मेरा ईमेल", r"मेरा फोन", r"मेरा पता", r"मेरा", r"नाम है", r"नाम",
            r"मेरा मोबाइल नंबर", r"मेरा आधार नंबर", r"मेरा पैन नंबर", r"जी मेरा", r"यह है",
            r"सर्वे नंबर", r"खसरा नंबर", r"खाता नंबर", r"क्षेत्रफल", r"हेक्टेयर",
            r"शेतकर्याचा प्रकार", r"शेतकरी प्रकार", r"किसान का प्रकार", r"किसान प्रकार",
            r"बताता हूँ", r"लििखये", r"भरिए", r"निवडा", r"चुनें", r"निवडा",
            
            # Hindi Field Labels
            r"पूरा नाम", r"पिता का नाम", r"माता का नाम", r"लिंग", r"जन्म तिथि", r"मोबाइल नंबर", 
            r"ईमेल आईडी", r"आधार नंबर", r"पैन नंबर", r"श्रेणी", r"वार्षिक पारिवारिक आय", 
            r"आय प्रमाणपत्र", r"स्थायी पता", r"राज्य", r"जिला", r"तालुका", r"गाँव", r"शहर", 
            r"पिनकोड", r"अभिभावक का व्यवसाय", r"परिवार का प्रकार", r"शारीरिक रूप से अक्षम", 
            r"अक्षमता प्रमाणपत्र", r"पाठ्यक्रम का नाम", r"पाठ्यक्रम प्रकार", r"अध्ययन का वर्ष", 
            r"प्रवेश मोड", r"भुगतान की गई फीस", r"फीस रसीद", r"अंतिम परीक्षा उत्तीर्ण", 
            r"बोर्ड / विश्वविद्यालय", r"उत्तीर्ण वर्ष", r"अंक", r"मार्कशीट", r"छात्रावास का नाम", 
            r"बैंक का नाम", r"शाखा", r"आईएफएससी कोड", r"खाता संख्या", r"पासबुक", r"उद्यमी का नाम", 
            r"आधार ओटीपी", r"संगठन का प्रकार", r"उद्यम का नाम", r"सामाजिक श्रेणी", r"विशेष रूप से सक्षम", 
            r"फ्लैट", r"द्वार", r"भवन", r"परिसर", r"सड़क", r"क्षेत्र", r"इलाका", r"गांव", r"कस्बा",
            r"व्यवसाय शुरू होने की तिथि", r"पिछला पंजीकरण", r"रोजगार विवरण", r"निवेश", r"कारोवार", 
            r"जीएसटीआईएन", r"किसान का प्रकार", r"स्वामित्व प्रकार", r"कुल भूमि", r"खसरा नंबर", 
            r"सर्वे नंबर", r"खाता नंबर", r"प्रथम नाम", r"अंतिम नाम", r"राष्ट्रीयता", r"पहचान पत्र", 
            r"आईडी नंबर", r"पत्राचार का पता", r"योग्यता डिग्री", r"विषय", r"शाखा", r"गेट पेपर", 
            r"परीक्षा शहर", r"आवेदक का नाम", r"मुद्रित नाम", r"नागरिकता", r"संचार के लिए पता", 
            r"आवासीय पता", r"कार्यालय का पता", r"पहचान का प्रमाण", r"पते का प्रमाण", 
            r"जन्म तिथि का प्रमाण", r"आय का स्रोत", r"प्रतिनिधि निर्धारिती", r"स्थान", r"दिनांक",
            
            # Marathi Phrases
            r"माझे नाव", r"माझा ईमेल", r"माझा फोन", r"माझा पत्ता", r"माझे", r"माझा",
            r"नावाचा", r"पत्ता आहे", r"नाव आहे", r"मझे नाव", r"नाब", r"मी आहे",
            r"आहे", r"आहेत", r"लिहा", r"सांगा", r"टाका", r"असे आहे",
            
            # Marathi Field Labels
            r"पूर्ण नाव", r"वडिलांचे नाव", r"आईचे नाव", r"लिंग", r"जन्मतारीख", r"मोबाईल नंबर", 
            r"ईमेल आयडी", r"आधार नंबर", r"पॅन नंबर", r"प्रवर्ग", r"वार्षिक उत्पन्न", 
            r"उत्पन्न प्रमाणपत्र", r"कायमचा पत्ता", r"राज्य", r"जिल्हा", r"तालुका", r"गाव", 
            r"शहर", r"पिनकोड", r"पालकांचा व्यवसाय", r"कुटुंब प्रकार", r"शारीरिकदृष्ट्या अपंग", 
            r"अपंगत्व प्रमाणपत्र", r"पदवीचे नाव", r"पदवी प्रकार", r"अभ्यासाचे वर्ष", r"प्रवेश मोड", 
            r"भरलेली फी", r"फी पावती", r"शेवटची परीक्षा उत्तीर्ण", r"बोर्ड / विद्यापीठ", 
            r"उत्तीर्ण वर्ष", r"गुण", r"मार्कशीट", r"वसतिगृहाचे नाव", r"बँकेचे नाव", r"शाखा", 
            r"आयएफएससी कोड", r"खाते क्रमांक", r"पासबुक", r"उद्योजकाचे नाव", r"आधार ओटीपी", 
            r"संघटनेचा प्रकार", r"उद्यमाचे नाव", r"उद्योगाचे नाव", r"उद्योग का नाम", r"उद्यम का नाम", r"व्यवसायाचे नाव", r"व्यवसाय का नाम", r"सामाजिक प्रवर्ग", r"विशेष दिव्यांग", r"फ्लॅट", 
            r"इमारत", r"परिसर", r"रस्ता", r"गल्ली", r"गुंतवणूक", r"उलाढाल", r"जिएसटीआयएन", 
            r"शेतकर्‍याचा प्रकार", r"मालकीचा प्रकार", r"एकूण जमीन", r"सर्वेक्षण क्र", r"खाता क्र", 
            r"पहिले नाव", r"आडनाव", r"राष्ट्रीयत्व", r"ओळखपत्र", r"आयडी क्रमांक", 
            r"पत्रव्यवहाराचा पत्ता", r"पात्रता पदवी", r"विषय", r"गेट पेपर", r"परीक्षा शहरे", 
            r"अर्जदार नाव", r"छापलेले नाव", r"नागरिकत्व", r"संपर्कासाठी पत्ता", r"निवासी पत्ता", 
            r"कार्यालयीन पत्ता", r"ओळखीचा पुरावा", r"पत्त्याचा पुरावा", r"जन्म तारखेचा पुरावा", 
            r"उत्पन्नाचा स्रोत", r"प्रतिनिधी", r"ठिकाण", r"तारीख",
            
            # General Starters
            r"actually", r"basically", r"hello", r"hi", r"hey", r"ok", r"okay", r"please", r"kindly",
            r"enter", r"fill", r"write", r"type", r"set", r"here is", r"here's", r"tell", r"speak",
            r"say", r"insert", r"put", r"कृपया", r"येथे", r"भरिए", r"डालिए"
        ]
        
        # Remove prefixes with priority to longest matches if possible, but regex is usually enough
        # Common stop words/suffixes after a prefix (English, Hindi, Marathi)
        stop_words = r"(?:is|as|are|of|ही|आहे|का|सांगतो|लिहा|टाका|म्हणून|असे|असं|म्हणजे|नांदणे|होता|होती|आहेत|भरिए|लिखिए|डालिए|करिए|सांगा|टाका|भरून घ्या|भरून|असा आहे|असे आहे|असा|अशी|असे|आहेत|असतं|सांगतो|सांगते)"
        
        for j in junk:
            pattern = r"^" + j + r"\s+" + stop_words + r"?\s*"
            if re.search(pattern, normalized, flags=re.I):
                normalized = re.sub(pattern, "", normalized, count=1, flags=re.I).strip()
                break

        # 🔹 Dynamic Label Removal (Robust - All Forms, All Languages)
        if label:
            # Clean label of markers often found in UI (asterisks, colons, dots)
            label_lower = label.lower().strip().replace("*", "").replace(":", "").replace(".", "").strip()
            if label_lower:
                # --- Pass 1: Exact label at start (with or without stop word) ---
                label_pattern = r"^" + re.escape(label_lower) + r"(?:\s+" + stop_words + r")?\s*"
                if re.search(label_pattern, normalized, flags=re.I):
                    normalized = re.sub(label_pattern, "", normalized, count=1, flags=re.I).strip()
                else:
                    # --- Pass 2: Partial label prefix match (first 1-N words of label) ---
                    # Try matching progressively longer subsets of the label words as a prefix
                    label_words = label_lower.split()
                    # Try from longest to shortest prefix (minimum 1 word if label > 1 word, else just 1)
                    for n in range(len(label_words), 0, -1):
                        partial = " ".join(label_words[:n])
                        partial_pattern = r"^" + re.escape(partial) + r"(?:\s+" + stop_words + r")?\s+"
                        if re.search(partial_pattern, normalized, flags=re.I):
                            normalized = re.sub(partial_pattern, "", normalized, count=1, flags=re.I).strip()
                            break

                # --- Pass 3: Label word removal wherever label appears at very start ---
                # Remove any remaining label word sequence from the very beginning
                label_words = label_lower.split()
                for word in label_words:
                    if len(word) > 2:  # Skip very short words to avoid over-stripping
                        start_word_pattern = r"^" + re.escape(word) + r"\s+"
                        if re.search(start_word_pattern, normalized, flags=re.I):
                            normalized = re.sub(start_word_pattern, "", normalized, count=1, flags=re.I).strip()
                            break  # Only remove one at a time to stay safe

                # --- Pass 4: Label also at end (e.g. "Rahul Sharma Full Name") ---
                label_suffix_pattern = r"\s+" + re.escape(label_lower) + r"(?:\s+" + stop_words + r")?\s*$"
                normalized = re.sub(label_suffix_pattern, "", normalized, flags=re.I).strip()
                
        # Handle trailing junk/suffixes (English, Hindi, Marathi)
        suffixes = [
            r"is my name", r"is my email", r"is my number", r"is my address",
            r"is my phone number", r"is my mobile number", r"is my pin",
            r"है", r"आहे", r"आहेत", r"जी", r"म्हणून", r"नावाचा", r"असं", r"असे", r"आहे का",
            r"शेतकरी", r"किसान",
            r"सांगा", r"लिहा", r"टाका", r"असे आहे", r"असतं", r"माझं नाव आहे", r"मेरा नाम है",
            r"माझे नाव आहे", r"नाव आहे", r"असे नाव आहे", r"असे आहे", r"लिहा", r"करा",
            r"is", r"are", r"was", r"were"
        ]
        suffix_pattern = r"\s+(?:" + "|".join(suffixes) + r")\.?\s*$"
        normalized = re.sub(suffix_pattern, "", normalized, flags=re.I).strip()

        # Handle Select/Dropdowns First
        choice_fields = [
            'gender', 'sex', 'category', 'family_type', 'phys_disabled', 'hosteller', 
            'scholarship', 'course_type', 'need_hostel', 'specially_abled',
            'org_type', 'social_category', 'main_activity', 'farmer_type',
            'title', 'status', 'marital_status', 'religion', 'ownership_type',
            'applicant_category', 'citizenship', 'comm_addr', 'poi_type', 'poa_type', 
            'podob_type', 'nationality', 'is_pwd', 'pwd_type', 'id_type', 'degree', 'stream'
        ]
        if any(x in field_id or x in field_name for x in choice_fields):
            return NLPEngine.extract_choice(normalized, field_id, field_name, target_lang)

        # Route to specific extractor
        result = normalized
        
        # 1. Names
        if any(x in field_id or x in field_name for x in ['name', 'fname', 'mname', 'lname', 'fullname']):
            result = NLPEngine.extract_name(normalized)

        # 2. Email
        elif 'email' in field_id or 'email' in field_name or field_type == 'email':
            result = NLPEngine.extract_email(normalized)

        # 3. Phone/Mobile
        elif any(x in field_id or x in field_name for x in ['phone', 'mobile', 'contact', 'tele']):
            result = NLPEngine.extract_phone(normalized)

        # 4. Age/Year
        elif 'age' in field_id or 'age' in field_name:
            result = NLPEngine.extract_age(normalized)

        # 5. Address
        elif any(x in field_id or x in field_name for x in ['address', 'addr', 'flat', 'building', 'road', 'village', 'street', 'locality']):
            result = NLPEngine.extract_address(normalized)

        # 6. Pincode
        elif any(x in field_id or x in field_name for x in ['pincode', 'zip', 'postal', 'pin']):
            result = NLPEngine.extract_pincode(normalized)

        # 7. Government IDs
        elif 'aadhaar' in field_id or 'aadhaar' in field_name:
            result = NLPEngine.extract_aadhaar(normalized)
        elif 'pan' in field_id or 'pan' in field_name:
            result = NLPEngine.extract_pan(normalized)
        elif 'udyam' in field_id or 'udyam' in field_name or 'gstin' in field_id or 'gstin' in field_name:
            result = normalized.upper().replace(" ", "")

        # 8. Numeric Fields
        elif field_type == 'number' or any(x in field_id or x in field_name for x in ['income', 'fee', 'amount', 'marks', 'code', 'year', 'salary', 'balance', 'investment', 'land', 'area', 'otp', 'nic']):
            if 'source' in field_id or 'source' in field_name:
                result = normalized
            else:
                result = NLPEngine.extract_number(normalized)

        # 9. Dates
        elif field_type == 'date' or any(x in field_id or x in field_name for x in ['dob', 'date', 'commencement', 'issuance', 'incorporation', 'birth']):
            result = NLPEngine.extract_date(normalized)

        # 10. Profession/Activity
        elif any(x in field_id or x in field_name for x in ['occupation', 'profession', 'designation', 'activity']):
            result = NLPEngine.extract_occupation(normalized)

        # 11. Institution/Firm/College
        elif any(x in field_id or x in field_name for x in ['college', 'institute', 'school', 'university', 'org', 'enterprise', 'firm', 'bank', 'premises']):
            result = NLPEngine.capitalize_name(normalized)

        # 12. Courses
        elif 'course' in field_id or 'course' in field_name:
            result = NLPEngine.capitalize_name(normalized)

        # 13. Banking
        elif 'ifsc' in field_id or 'ifsc' in field_name:
            # Transliterate to handle cases where voice engine transcribes technical code in local script
            transliterated = NLPEngine.transliterate_to_latin(normalized)
            result = transliterated.upper().replace(" ", "")
        elif 'account' in field_id or 'account' in field_name:
            result = re.sub(r"\D", "", normalized)

        # 14. Password (Already handled early, but just in case)
        elif 'password' in field_id or 'password' in field_name or 'confirm' in field_id or 'confirm' in field_name or field_type == 'password':
            result = NLPEngine.extract_password(normalized)
        
        else:
            # Fallback for generic text
            cleaned = NLPEngine.remove_filler_phrases(normalized)
            result = NLPEngine.capitalize_name(cleaned)

        # 🔹 Language Enforcement
        excluded_fields = [
            'email', 'phone', 'mobile', 'aadhaar', 'pan', 'pincode', 'number', 
            'income', 'fee', 'date', 'dob', 'state', 'district', 'subdistrict', 
            'city', 'taluka', 'ifsc', 'account_no', 'amount', 'marks', 'otp',
            'udyam', 'code', 'year', 'total_land', 'land_khasra', 'land_khata', 'land_area_part',
            'commencement', 'issuance', 'incorporation', 'birth'
        ]

        # A. For excluded fields (technical/numeric), FORCE translation back to English if they contain non-ASCII
        if any(x in field_id or x in field_name or field_type == x for x in excluded_fields):
            if any(ord(c) > 127 for c in result):
                try:
                    from googletrans import Translator
                    t = Translator()
                    # We translate to English to get digits and Latin characters
                    # Using a timeout to prevent hanging
                    translated = t.translate(result, dest='en').text
                    if translated and any(ord(c) < 128 for c in translated):
                        result = translated
                except Exception as e:
                    print(f"DEBUG: English translation fallback failed for {field_id}: {e}")
                    # If translation fails, we try a manual transliteration for common characters
                    # (Simple Devanagari to Latin mapping)
                    devanagari_to_latin = {
                        'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
                        'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
                        'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
                        'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
                        'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
                        'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
                        'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
                        'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ं': 'n'
                    }
                    temp_result = ""
                    for char in result:
                        temp_result += devanagari_to_latin.get(char, char)
                    result = temp_result

                # After translation/transliteration, re-clean numeric/email fields
                if any(x in field_id or x in field_name for x in ['phone', 'mobile', 'aadhaar', 'pincode', 'account_no', 'otp', 'pan']):
                    result = re.sub(r"\D", "", result) if 'pan' not in field_id else result.upper().replace(" ", "")
                elif 'email' in field_id or 'email' in field_name:
                    result = result.lower().replace(" ", "").replace("at", "@").replace("dot", ".")
                    # 🔹 If still contains non-ASCII, use a manual transliteration as fallback
                    if any(ord(c) > 127 for c in result):
                        devanagari_to_latin = {
                            'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
                            'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
                            'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
                            'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
                            'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
                            'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm',
                            'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
                            'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ं': 'n'
                        }
                        temp_res = ""
                        for char in result:
                            temp_res += devanagari_to_latin.get(char, char)
                        result = temp_res
                    
                    # Final cleanup of any remaining non-ASCII
                    result = re.sub(r'[^\x00-\x7F]+', '', result)
                elif any(x in field_id or x in field_name for x in ['date', 'dob', 'commencement', 'birth']):
                    # Re-run extract_date if it was translated back to English
                    result = NLPEngine.extract_date(result)

        # B. For other fields, translate to target language if it is Hindi/Marathi
        elif target_lang in ['hi', 'mr']:
            try:
                from googletrans import Translator
                t = Translator()
                # If the current result is already non-ASCII (likely already in target lang), skip translation
                if all(ord(c) < 128 for c in result):
                    result = t.translate(result, dest=target_lang).text
            except:
                pass

        return result

    @staticmethod
    def extract_choice(text, field_id, field_name="", target_lang="en"):
        # Mappings for various select fields across all forms
        choices = {
            'gender': {
                'male': ['male', 'man', 'boy', 'gentleman', 'पुरुष', 'मुलगा', 'आदमी', 'पु', 'पुरूष', 'मुलगा', 'लड़का', 'ladka'],
                'female': ['female', 'woman', 'girl', 'lady', 'महिला', 'मुलगी', 'स्त्री', 'औरत', 'स्त्री', 'मुलगी', 'लड़की', 'ladki'],
                'transgender': ['transgender', 'other', 'third', 'इतर', 'तीसरा', 'अन्य', 'तृतीयपंथी', 'others']
            },
            'category': {
                'ebc': ['ebc', 'economically backward', 'ईबीसी', 'आर्थिकदृष्ट्या मागास'],
                'sc': ['sc', 'scheduled caste', 'एससी', 'अनुसूचित जाती'],
                'st': ['st', 'scheduled tribe', 'एसटी', 'अनुसूचित जमाती'],
                'obc': ['obc', 'other backward', 'ओबीसी', 'इतर मागास'],
                'general': ['general', 'open', 'सामान्य', 'खुला', 'ओपन']
            },
            'family_type': {
                'nuclear': ['nuclear', 'small', 'एकल', 'लहान', 'स्मॉल'],
                'joint': ['joint', 'big', 'संयुक्त', 'एकत्र', 'बिग']
            },
            'yes_no': {
                'yes': ['yes', 'yeah', 'true', 'हाँ', 'हो', 'होय', 'जी हाँ', 'खरं', 'हा'],
                'no': ['no', 'false', 'नहीं', 'नाही', 'नको', 'जी नहीं', 'खोटं', 'ना']
            },
            'course_type': {
                'ug': ['ug', 'undergraduate', 'यूजी', 'पदवी'],
                'pg': ['pg', 'postgraduate', 'पीजी', 'व्युत्तर'],
                'diploma': ['diploma', 'डिप्लोमा'],
                'certificate': ['certificate', 'प्रमाणपत्र']
            },
            'org_type': {
                'proprietorship': ['proprietorship', 'single', 'स्वत्व', 'मालकी'],
                'partnership': ['partnership', 'भागीदारी', 'फर्म'],
                'huf': ['huf', 'hindu undivided family', 'हिंदू अविभक्त कुटुंब'],
                'llp': ['llp', 'limited liability partnership'],
                'private limited': ['private limited', 'pvt ltd'],
                'public limited': ['public limited'],
                'cooperative': ['cooperative society', 'सहकारी संस्था'],
                'trust': ['trust', 'न्यास'],
                'society': ['society', 'सोसायटी']
            },
            'main_activity': {
                'manufacturing': ['manufacturing', 'production', 'निर्माण', 'उत्पादन'],
                'services': ['services', 'सेवा']
            },
            'farmer_type': {
                'small': ['small', 'marginal', 'लहान', 'अल्पभूधारक', 'सीमांत', 'Small & Marginal Farmer', 'अल्प आणि अत्यल्प भूधारक शेतकरी', 'lahan', 'alpa', 'लहान शेतकरी'],
                'landholder': ['landholder', 'above 2', 'मोठा', 'जमीनधारक', 'Landholder Farmer', 'भूधारक शेतकरी', 'motha', 'mota', 'jamin', 'मोठा शेतकरी']
            },
            'ownership_type': {
                'single': ['single', 'own', 'स्वतःचे', 'एकल'],
                'joint': ['joint', 'सामायिक', 'संयुक्त']
            },
            'applicant_category': {
                'individual': ['individual', 'personal', 'वैयक्तिक'],
                'huf': ['huf', 'hindu undivided family'],
                'company': ['company', 'कंपनी'],
                'firm': ['firm', 'partnership'],
                'trust': ['trust', 'न्यास']
            },
            'gate_stream': {
                'computer science': ['computer science', 'cs', 'it', 'आयटी'],
                'electronics': ['electronics', 'ec', 'इलेक्ट्रॉनिक्स'],
                'electrical': ['electrical', 'ee', 'इलेक्ट्रिकल'],
                'mechanical': ['mechanical', 'me', 'मेकॅनिकल'],
                'civil': ['civil', 'ce', 'सिव्हिल'],
                'chemical': ['chemical', 'ch', 'केमिकल']
            },
            'id_type': {
                'aadhaar card': ['aadhaar', 'adhar', 'आधार'],
                'passport': ['passport', 'पासपोर्ट'],
                'pan card': ['pan', 'पॅन'],
                'voter id': ['voter', 'election', 'मतदान'],
                'driving license': ['driving', 'license', 'परवाना'],
                'college id': ['college', 'id', 'कॉलेज']
            }
        }

        # Determine which group to use
        group_name = 'yes_no'
        fid_fname = (field_id + field_name).lower()
        
        if 'gender' in fid_fname: group_name = 'gender'
        elif 'category' in fid_fname: group_name = 'category'
        elif 'family' in fid_fname: group_name = 'family_type'
        elif 'course_type' in fid_fname: group_name = 'course_type'
        elif 'org_type' in fid_fname or 'applicant_category' in fid_fname: group_name = 'org_type'
        elif 'main_activity' in fid_fname: group_name = 'main_activity'
        elif 'farmer_type' in fid_fname: group_name = 'farmer_type'
        elif 'ownership' in fid_fname: group_name = 'ownership_type'
        elif 'stream' in fid_fname or 'branch' in fid_fname: group_name = 'gate_stream'
        elif 'id_type' in fid_fname: group_name = 'id_type'
        elif any(x in fid_fname for x in ['pwd', 'disabled', 'hosteller', 'scholarship', 'need_hostel', 'specially', 'abled', 'divyang']): group_name = 'yes_no'
        
        group = choices.get(group_name, choices['yes_no'])

        # Exact or partial match with word boundaries for better precision
        text = text.lower().strip()
        matched_key = None
        
        # Priority check for gender to avoid false positives in other fields
        if group_name == 'gender':
            # Check female first as requested
            if any(re.search(r'\b' + re.escape(alias) + r'\b', text, re.I) for alias in group['female']):
                matched_key = 'female'
            elif any(re.search(r'\b' + re.escape(alias) + r'\b', text, re.I) for alias in group['male']):
                matched_key = 'male'
            elif any(re.search(r'\b' + re.escape(alias) + r'\b', text, re.I) for alias in group['transgender']):
                matched_key = 'transgender'
        
        if not matched_key:
            for key, aliases in group.items():
                # Use word boundaries for aliases to avoid partial matches (e.g., 'hi' in 'nahi')
                if any(re.search(r'\b' + re.escape(alias) + r'\b', text, re.I) for alias in aliases):
                    matched_key = key
                    break
        
        if not matched_key:
            # Fallback to simple substring match for cases where word boundaries might fail (e.g. non-space languages)
            # but only for aliases longer than 2 characters
            for key, aliases in group.items():
                if any(alias in text for alias in aliases if len(alias) > 2):
                    matched_key = key
                    break
        
        if not matched_key:
            return text

        # 🔹 If target_lang is hi/mr, we return the translated version so UI can match it
        if target_lang in ['hi', 'mr']:
            translation_map = {
                'hi': {
                    'male': 'पुरुष', 'female': 'महिला', 'transgender': 'ट्रांसजेंडर',
                    'ebc': 'ईबीसी', 'sc': 'एससी', 'st': 'एसटी', 'obc': 'ओबीसी', 'general': 'सामान्य',
                    'nuclear': 'एकल', 'joint': 'संयुक्त',
                    'yes': 'हाँ', 'no': 'नहीं',
                    'ug': 'यूजी', 'pg': 'पीजी', 'diploma': 'डिप्लोमा', 'certificate': 'प्रमाणपत्र',
                    'proprietorship': 'मालकी', 'partnership': 'भागीदारी', 'manufacturing': 'निर्माण', 'services': 'सेवा',
                    'small': 'लघु और सीमांत किसान (2 हेक्टेयर तक)', 'landholder': 'भूस्वामी किसान (2 हेक्टेयर से ऊपर)', 'individual': 'व्यक्तिगत'
                },
                'mr': {
                    'male': 'पुरुष', 'female': 'महिला', 'transgender': 'तृतीयपंथी',
                    'ebc': 'ईबीसी', 'sc': 'एससी', 'st': 'एसटी', 'obc': 'ओबीसी', 'general': 'सामान्य',
                    'nuclear': 'एकल', 'joint': 'संयुक्त',
                    'yes': 'होय', 'no': 'नाही',
                    'ug': 'यूजी', 'pg': 'पीजी', 'diploma': 'डिप्लोमा', 'certificate': 'प्रमाणपत्र',
                    'proprietorship': 'मालकी', 'partnership': 'भागीदारी', 'manufacturing': 'उत्पादन', 'services': 'सेवा',
                    'small': 'अल्प आणि अत्यल्प भूधारक शेतकरी (२ हेक्टरपर्यंत)', 'landholder': 'भूधारक शेतकरी (२ हेक्टरच्या वर)', 'individual': 'वैयक्तिक'
                }
            }
            return translation_map.get(target_lang, {}).get(matched_key, matched_key.replace("_", " ").capitalize())

        # Default English Return (Matching the <option> values in HTML)
        if matched_key == 'ebc': return 'EBC'
        if matched_key == 'ug' or matched_key == 'pg': return matched_key.upper()
        if matched_key == 'huf': return 'Hindu Undivided Family (HUF)'
        if matched_key == 'llp': return 'Limited Liability Partnership (LLP)'
        if matched_key == 'small' and 'farmer' in fid_fname: return 'Small & Marginal Farmer'
        if matched_key == 'landholder' and 'farmer' in fid_fname: return 'Landholder Farmer'
        return matched_key.replace("_", " ").capitalize()

    @staticmethod
    def extract_name(text):
        # Additional cleaning for name if remove_filler_phrases missed something
        cleaned = re.sub(r"^(is|as|of|the|a|an)\s+", "", text, flags=re.I)
        return NLPEngine.capitalize_name(cleaned.strip())

    @staticmethod
    def transliterate_to_latin(text):
        # Very basic Devanagari to Latin mapping for email usernames
        mapping = {
            'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au',
            'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
            'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
            'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
            'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
            'प': 'p', 'फ': 'f', 'ब': 'b', 'भ': 'bh', 'म': 'm',
            'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
            'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au',
            'ं': 'n', 'ः': 'h', '्': '', '़': '', '०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
        }
        res = ""
        for char in text:
            res += mapping.get(char, char)
        return res

    @staticmethod
    def extract_email(text):
        # Handle spoken symbols in multiple languages (variations of 'at' and 'dot')
        
        # English variants
        text = re.sub(r"\s*at\s+the\s+rate\s*(?:of\s*)?", "@", text, flags=re.I)
        text = re.sub(r"\s+at\s+", "@", text, flags=re.I)
        # Match 'dot' surrounded by spaces, at start, or at end of string
        text = re.sub(r"(?<=\S)\s+dot\s+(?=\S)", ".", text, flags=re.I)  # between words
        text = re.sub(r"\s+dot\s*$", ".", text, flags=re.I)              # trailing dot
        text = re.sub(r"^dot\s+", ".", text, flags=re.I)                 # leading dot
        text = re.sub(r"\s+dot\s+", ".", text, flags=re.I)               # any remaining (fallback)
        
        # Hindi/Marathi variants (Comprehensive list)
        # Handle 'एट द रेट', 'ऐट द रेट', 'अ‍ॅट द रेट', etc.
        text = re.sub(r"\s*(?:एट|ऐट|अ‍ॅट|अॅट|एत|एत|आत|अ‍ॅट)\s*(?:द|दी)?\s*(?:रेट|रेत)(?:\s*ऑफ)?\s*", "@", text)
        text = re.sub(r"\s*(?:डॉट|डोट|पॉइंट|प्वाइंट|बिंदू)\s*", ".", text)
        
        # Transliterate any remaining Hindi/Marathi characters to Latin (for the username part)
        text = NLPEngine.transliterate_to_latin(text)
        
        # Remove all spaces and lowercase
        text = text.replace(" ", "").lower()
        
        # Final cleanup for common mistakes
        text = text.replace("(at)", "@").replace("[at]", "@").replace("(dot)", ".").replace("[dot]", ".")
        
        return text

    @staticmethod
    def extract_phone(text):
        text = NLPEngine.words_to_numbers(text)
        digits = re.sub(r"\D", "", text)
        # Find 10 consecutive digits starting with 6-9
        match = re.search(r"[6-9]\d{9}", digits)
        if match:
            return match.group(0)
        # Fallback to last 10 digits if no match but length >= 10
        if len(digits) >= 10:
            return digits[-10:]
        return digits

    @staticmethod
    def extract_age(text):
        text = NLPEngine.words_to_numbers(text)
        match = re.search(r"\d+", text)
        return match.group(0) if match else text

    @staticmethod
    def extract_address(text):
        # Convert words like "one", "two" to "1", "2"
        text = NLPEngine.words_to_numbers(text)
        return NLPEngine.capitalize_address(text.strip())

    @staticmethod
    def extract_pincode(text):
        text = NLPEngine.words_to_numbers(text)
        match = re.search(r"\d{6}", text)
        return match.group(0) if match else re.sub(r"\D", "", text)

    @staticmethod
    def extract_aadhaar(text):
        text = NLPEngine.words_to_numbers(text)
        digits = re.sub(r"\D", "", text)
        return digits[:12]

    @staticmethod
    def extract_pan(text):
        # First convert number words to digits (e.g., 'ONE' to '1')
        text = NLPEngine.words_to_numbers(text)
        # Remove all spaces and uppercase
        text = re.sub(r"\s", "", text).upper()
        # Look for the standard 10-character PAN pattern
        match = re.search(r"[A-Z]{5}\d{4}[A-Z]", text)
        return match.group(0) if match else text

    @staticmethod
    def extract_occupation(text):
        return NLPEngine.capitalize_name(text.strip())

    @staticmethod
    def extract_number(text):
        text = NLPEngine.words_to_numbers(text)
        # Match decimal numbers first (e.g. 10.0, 1.5, 0.25), then integers
        match = re.search(r'\d+\.\d+', text)
        if match:
            return match.group(0)
        match = re.search(r'\d+', text)
        return match.group(0) if match else re.sub(r'[^\d.]', '', text)

    @staticmethod
    def extract_date(text):
        # Spoken dates: "5th of january 1990", "05 01 1990", "year 2000 month 05 day 20"
        if not text: return ""
        text = text.lower().strip()
        
        # 🔹 Handle separators spoken as words
        # 🔹 Handle separators and ordinals (1st, 2nd, etc.)
        text = re.sub(r'(\d+)(st|nd|rd|th)\b', r'\1', text)
        separators = ["slash", "dash", "hyphen", "dot", "point", "of"]
        for sep in separators:
            text = re.sub(r'\b' + sep + r'\b', " ", text)
        
        # 🔹 Month name mapping
        months = {
            'january': '01', 'february': '02', 'march': '03', 'april': '04', 'may': '05', 'june': '06',
            'july': '07', 'august': '08', 'september': '09', 'october': '10', 'november': '11', 'december': '12',
            'jan': '01', 'feb': '02', 'mar': '03', 'apr': '04', 'jun': '06', 'jul': '07', 'aug': '08', 'sep': '09', 'sept': '09', 'oct': '10', 'nov': '11', 'dec': '12'
        }
        months_local = {
            'जनवरी': '01', 'फरवरी': '02', 'मार्च': '03', 'अप्रैल': '04', 'मई': '05', 'जून': '06',
            'जुलाई': '07', 'अगस्त': '08', 'सितंबर': '09', 'अक्टूबर': '10', 'नवंबर': '11', 'दिसंबर': '12',
            'जानेवारी': '01', 'फेब्रुवारी': '02', 'मार्च': '03', 'एप्रिल': '04', 'मे': '05', 'जून': '06', 
            'जुलै': '07', 'ऑगस्ट': '08', 'सप्टेंबर': '09', 'ऑक्टोबर': '10', 'नोव्हेंबर': '11', 'डिसेंबर': '12'
        }
        months.update(months_local)
        
        for name, num in months.items():
            text = re.sub(r'\b' + name + r'\b', f" {num} ", text)
        
        # 🔹 General cleaning
        text = text.replace("-", " ").replace("/", " ").replace(".", " ").replace(",", " ")
        
        # 🔹 Words to numbers conversion
        text = NLPEngine.words_to_numbers(text)
        
        # 🔹 Extract numeric parts
        parts = re.findall(r"\d+", text)
        
        # Merge potential split year parts (e.g., ['20', '24'] -> ['2024'])
        if len(parts) >= 4:
            for i in range(len(parts) - 1):
                p1, p2 = parts[i], parts[i+1]
                if (p1 == "19" or p1 == "20") and len(p2) == 2:
                    parts[i] = p1 + p2
                    parts.pop(i+1)
                    break

        if len(parts) >= 3:
            year, month, day = None, None, None
            
            # Find year (4 digits first)
            for p in parts:
                if len(p) == 4 and 1900 <= int(p) <= 2100:
                    year = p
                    parts.remove(p)
                    break
            
            if year:
                try:
                    p1 = int(parts[0])
                    p2 = int(parts[1])
                    if p1 > 12: 
                        day, month = str(p1).zfill(2), str(p2).zfill(2)
                    elif p2 > 12:
                        day, month = str(p2).zfill(2), str(p1).zfill(2)
                    else:
                        # Ambiguous: assume DD-MM (India)
                        day, month = str(p1).zfill(2), str(p2).zfill(2)
                except: pass
            else:
                # No 4-digit year, assume last part is 2-digit year
                if len(parts) >= 3:
                    try:
                        day = parts[0].zfill(2)
                        month = parts[1].zfill(2)
                        y_val = int(parts[2])
                        if y_val < 100:
                            year = str(2000 + y_val) if y_val < 50 else str(1900 + y_val)
                        else:
                            year = str(y_val)
                    except: pass
                
            if year and month and day:
                try:
                    m_int, d_int = int(month), int(day)
                    if m_int > 12 and d_int <= 12:
                        month, day = day, month
                    
                    extracted_date = f"{year}-{month}-{day}"
                    from datetime import datetime
                    if datetime.strptime(extracted_date, "%Y-%m-%d") > datetime.now():
                        return {"error": "Future dates are not allowed"}
                    return extracted_date
                except: pass
            
        return text

    @staticmethod
    def words_to_numbers(text):
        if not text: return ""
        
        # 1. Basic digit mapping
        number_map = {
            'zero': '0', 'one': '1', 'two': '2', 'three': '3', 'four': '4', 'five': '5', 'six': '6', 'seven': '7', 'eight': '8', 'nine': '9', 'ten': '10',
            'eleven': '11', 'twelve': '12', 'thirteen': '13', 'fourteen': '14', 'fifteen': '15',
            'sixteen': '16', 'seventeen': '17', 'eighteen': '18', 'nineteen': '19', 'twenty': '20',
            'thirty': '30', 'forty': '40', 'fifty': '50', 'sixty': '60', 'seventy': '70', 'eighty': '80', 'ninety': '90',
            'first': '1', 'second': '2', 'third': '3', 'fourth': '4', 'fifth': '5',
            # Hindi Cardinals
            'शून्य': '0', 'एक': '1', 'दो': '2', 'तीन': '3', 'चार': '4', 'पाँच': '5', 'छह': '6', 
            'सात': '7', 'आठ': '8', 'नौ': '9', 'दस': '10',
            # Marathi Cardinals
            'शून्य': '0', 'एक': '1', 'दोन': '2', 'तीन': '3', 'चार': '4', 'पाच': '5', 'सहा': '6', 'सात': '7', 
            'आठ': '8', 'नऊ': '9', 'दहा': '10',
            # Devanagari Digits
            '०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
        }
        
        result = text.lower()
        
        # 2. Handle Multipliers (Lakh, Crore, Thousand, etc.)
        multipliers = [
            (r'\b(?:crore|crores|करोड|कोटी)\b', 10000000),
            (r'\b(?:lakh|lakhs|lac|lacs|लाख)\b', 100000),
            (r'\b(?:thousand|thousands|हजार)\b', 1000),
            (r'\b(?:million|millions|मिलियन)\b', 1000000),
            (r'\b(?:billion|billions|बिलियन)\b', 1000000000)
        ]
        
        for pattern, mult in multipliers:
            matches = re.finditer(r'(\d+|' + '|'.join(number_map.keys()) + r')\s*' + pattern, result, flags=re.I)
            for m in matches:
                val_str = m.group(1)
                try:
                    val = int(number_map.get(val_str, val_str))
                    final_val = val * mult
                    result = result.replace(m.group(0), str(final_val))
                except: continue

        # 3. Apply standard word-to-digit mapping
        sorted_keys = sorted(number_map.keys(), key=len, reverse=True)
        for word in sorted_keys:
            digit = number_map[word]
            if re.match(r'[a-zA-Z]', word[0]):
                result = re.sub(r'\b' + word + r'\b', digit, result, flags=re.I)
            else:
                result = result.replace(word, digit)
                
        return result

    @staticmethod
    def remove_filler_phrases(text):
        fillers = [
            r"\b(my|the|this is|it is|that is|i have|i am|please|kindly|here is|here's|actually|basically|you know|sort of|kind of|i mean|like|well|my|maya|mine|our)\b",
            r"\b(मेरा|यह|वह|माझा|हे|कृपया|आहे|आहेत|जी|आणि|आणि पण|बरं का|असं|असे|माझे|माझ्या|मझे|आहेच)\b",
            r"\b(enter|fill|write|type|set|tell|say|speak|insert|put)\b",
        ]
        result = text.lower()
        for pattern in fillers:
            result = re.sub(pattern, " ", result, flags=re.I)
        result = re.sub(r"[.,?!]", " ", result)
        result = re.sub(r"\s+", " ", result).strip()
        return result

    @staticmethod
    def capitalize_name(name):
        if not name: return ""
        return " ".join(word.capitalize() for word in name.split())

    @staticmethod
    def capitalize_address(address):
        small_words = ['at', 'in', 'on', 'of', 'the', 'near', 'and', 'by']
        words = address.split()
        if not words: return ""
        result = [words[0].capitalize()]
        for word in words[1:]:
            if word.lower() in small_words: result.append(word.lower())
            else: result.append(word.capitalize())
        return " ".join(result)

    @staticmethod
    def extract_password(text):
        if not text: return ""
        
        junk_patterns = [
            r"^(?:actually|basically)?\s*(?:my)?\s*(?:enter|type|write|fill|set|confirm)?\s*(?:new)?\s*password\s*(?:is|as|equals)?\s*",
            r"^(?:confirm)\s*(?:is|val)?\s*"
        ]
        
        cleaned = text.strip()
        for pat in junk_patterns:
            cleaned = re.sub(pat, "", cleaned, flags=re.IGNORECASE)
            
        replacements = [
            ("at the rate", "@"),
            ("underscore", "_"),
            ("dot", "."),
            ("hash", "#"),
            ("capital ", ""),
            ("small ", "")
        ]
        
        for old, new in replacements:
            cleaned = re.sub(old, new, cleaned, flags=re.IGNORECASE)

        cleaned = cleaned.replace(" ", "")
        return cleaned
