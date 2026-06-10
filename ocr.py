import sys
import re
import cv2
import numpy as np
from PyQt6.QtWidgets import (
    QApplication, QMainWindow, QWidget, QLabel,
    QPushButton, QTextEdit, QFileDialog, QVBoxLayout,
    QGridLayout, QMessageBox
)
from PyQt6.QtGui import QFont
from PyQt6.QtCore import Qt
from paddleocr import PaddleOCR

# ===============================
# OCR ENGINE (CONSISTENT CONFIG)
# ===============================
ocr = PaddleOCR(
    use_angle_cls=False,   # angle classifier disabled
    lang='en',
    use_gpu=False,
    show_log=False
)

# ===============================
# IMAGE PREPROCESSING
# ===============================
def preprocess_image(path):
    img = cv2.imread(path)
    if img is None:
        raise ValueError("Invalid image file")

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    gray = cv2.bilateralFilter(gray, 9, 75, 75)

    thresh = cv2.adaptiveThreshold(
        gray,
        255,
        cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
        cv2.THRESH_BINARY,
        31,
        2
    )
    return thresh

# ===============================
# OCR TEXT EXTRACTION (SAFE)
# ===============================
def extract_text(image_path):
    img = preprocess_image(image_path)

    result = ocr.ocr(img)

    if result is None:
        return ""

    text_lines = []

    for line in result:
        if not line:
            continue
        for word in line:
            if word and len(word) > 1:
                text_lines.append(word[1][0])

    return " ".join(text_lines)


def calculate_name_accuracy(name, text):
    if not name:
        return None

    # Common unwanted words in PAN/Aadhaar OCR
    common_words = {
        "GOVERNMENT", "INDIA", "DOB", "MALE", "FEMALE",
        "INCOME", "TAX", "DEPARTMENT", "OF", "THE","Permanent","Account","Number","Permanent Account Number"  }

    name_words = [
        w.upper() for w in name.split()
        if w.upper() not in common_words
    ]

    if not name_words:
        return None

    text_upper = text.upper()

    matched = sum(1 for w in name_words if w in text_upper)

    accuracy = int((matched / len(name_words)) * 100)
    return f"{accuracy}%"

# ===============================
# FIELD EXTRACTION
# ===============================
def extract_fields(text):
    data = {}

    data["Aadhaar"] = re.search(r'\b\d{4}\s\d{4}\s\d{4}\b', text)
    data["PAN"] = re.search(r'\b[A-Z]{5}[0-9]{4}[A-Z]\b', text)
    data["Voter ID"] = re.search(r'\b[A-Z]{3}[0-9]{7}\b', text)
    data["DOB"] = re.search(r'\b\d{2}/\d{2}/\d{4}\b', text)

    if re.search(r'\bMALE\b', text, re.I):
        data["Gender"] = "Male"
    elif re.search(r'\bFEMALE\b', text, re.I):
        data["Gender"] = "Female"
    else:
        data["Gender"] = None

    name_match = re.findall(
    r'\b[A-Z][a-z]+(?:\s[A-Z][a-z]+){1,2}\b',
    text
    )
    data["Name"] = name_match[0] if name_match else None
    data["PAN Name Accuracy"] = calculate_name_accuracy(data["Name"], text)


    # Extract regex groups
    for k, v in data.items():
        if hasattr(v, "group"):
            data[k] = v.group()

    return data

# ===============================
# MAIN WINDOW
# ===============================
class IDOCRApp(QMainWindow):
    def __init__(self):
        super().__init__()
        self.setWindowTitle("Indian ID OCR – Aadhaar / PAN / Voter")
        self.setGeometry(200, 100, 900, 600)

        font_title = QFont("Segoe UI", 14, QFont.Weight.Bold)

        title = QLabel("🪪 Indian ID OCR Information Extractor")
        title.setFont(font_title)
        title.setAlignment(Qt.AlignmentFlag.AlignCenter)

        self.upload_btn = QPushButton("Upload ID Card Image")
        self.upload_btn.clicked.connect(self.load_image)

        self.raw_text = QTextEdit()
        self.raw_text.setPlaceholderText("Raw OCR text will appear here...")
        self.raw_text.setReadOnly(True)

        self.result_box = QTextEdit()
        self.result_box.setPlaceholderText("Extracted information...")
        self.result_box.setReadOnly(True)

        layout = QGridLayout()
        layout.addWidget(self.upload_btn, 0, 0, 1, 2)
        layout.addWidget(QLabel("Raw OCR Output:"), 1, 0)
        layout.addWidget(QLabel("Extracted Fields:"), 1, 1)
        layout.addWidget(self.raw_text, 2, 0)
        layout.addWidget(self.result_box, 2, 1)

        container = QWidget()
        main_layout = QVBoxLayout()
        main_layout.addWidget(title)
        main_layout.addLayout(layout)
        container.setLayout(main_layout)

        self.setCentralWidget(container)

    def load_image(self):
        file_path, _ = QFileDialog.getOpenFileName(
            self,
            "Select ID Card Image",
            "",
            "Images (*.png *.jpg *.jpeg)"
        )

        if not file_path:
            return

        try:
            text = extract_text(file_path)
            self.raw_text.setText(text)

            fields = extract_fields(text)
            result_text = ""

            for key, value in fields.items():
                result_text += f"{key}: {value}\n"

            self.result_box.setText(result_text)

        except Exception as e:
            QMessageBox.critical(self, "Error", str(e))

# ===============================
# RUN APPLICATION
# ===============================
if __name__ == "__main__":
    app = QApplication(sys.argv)
    window = IDOCRApp()
    window.show()
    sys.exit(app.exec())
