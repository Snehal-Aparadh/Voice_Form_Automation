let langData = {};
let currentLang = "en";

/* Load JSON */
async function loadLanguage(lang) {
  try {
    window.currentLang = lang;

    const res = await fetch(`/static/locales/${lang}.json`);
    if (!res.ok) throw new Error("JSON not found");
    langData = await res.json();
    window.langData = langData; // Expose globally
    applyDashboardTranslations(); // Force dashboard update
    applyAuthTranslations();      // Always translate login/register labels
    applyLanguage();
    localStorage.setItem("lang", lang);
    if (document.getElementById("form_lang")) {
      document.getElementById("form_lang").value = lang;
    }

    // Update voice recognition language
    if (lang === "hi") {
      // Set Hindi for voice recognition
      setVoiceLanguage("hi-IN");
    } else if (lang === "mr") {
      // Set Marathi for voice recognition
      setVoiceLanguage("mr-IN");
    } else {
      // Default to English
      setVoiceLanguage("en-IN");
    }

    // 🔔 notify geo translator
    document.dispatchEvent(
      new CustomEvent("languageChanged", { detail: { lang } })
    );

  } catch (e) {
    console.error("Language load error:", e);
  }
}

/* Global helper for validation messages */
window.getValMsg = function (key, fallback) {
  if (window.langData && window.langData.validation && window.langData.validation[key]) {
    return window.langData.validation[key];
  }
  if (window.langData && window.langData.messages && window.langData.messages[key]) {
    return window.langData.messages[key];
  }
  return fallback;
};

/* Function to update voice recognition language */
function setVoiceLanguage(langCode) {
  // This will be used by the voice recognition system
  window.VOICE_LANGUAGE = langCode;
  console.log("Voice language set to:", langCode);
}


function applyAuthTranslations() {
  if (!langData.auth) return;

  // 1. Login Page
  if (document.getElementById('loginForm') && langData.auth.login) {
    const l = langData.auth.login;
    if (document.getElementById('loginWelcome')) document.getElementById('loginWelcome').textContent = l.welcome;
    if (document.getElementById('loginMobileLabel')) document.getElementById('loginMobileLabel').textContent = l.mobileLabel;
    // The mobile input uses id="mobile" (not "loginMobile")
    if (document.getElementById('mobile')) document.getElementById('mobile').placeholder = l.mobilePlaceholder;
    if (document.getElementById('loginPasswordLabel')) document.getElementById('loginPasswordLabel').textContent = l.passwordLabel;
    if (document.getElementById('loginBtnText')) document.getElementById('loginBtnText').textContent = l.loginButton;
    if (document.getElementById('noAccountText')) document.getElementById('noAccountText').textContent = l.noAccount;
    if (document.getElementById('signUpLink')) document.getElementById('signUpLink').textContent = l.signUp;
    // Change Password button and modal
    if (l.changePassword) {
      if (document.getElementById('changePasswordBtn')) document.getElementById('changePasswordBtn').textContent = l.changePassword;
      if (document.getElementById('changePwdModalTitle')) document.getElementById('changePwdModalTitle').textContent = l.changePassword;
    }
    if (l.oldPassword && document.getElementById('oldPasswordLabel')) document.getElementById('oldPasswordLabel').textContent = l.oldPassword;
    if (l.newPassword && document.getElementById('newPasswordLabel')) document.getElementById('newPasswordLabel').textContent = l.newPassword;
    if (l.savePassword && document.getElementById('savePwdBtn')) document.getElementById('savePwdBtn').textContent = l.savePassword;

    if (l.title) document.title = l.title;
  }

  // 2. Register Page
  if (document.getElementById('registrationForm') && langData.auth.register) {
    const r = langData.auth.register;
    if (document.getElementById('regHeader')) document.getElementById('regHeader').textContent = r.header;
    if (document.getElementById('regFullNameLabel')) document.getElementById('regFullNameLabel').textContent = r.fullNameLabel;
    if (document.getElementById('regMobileLabel')) document.getElementById('regMobileLabel').textContent = r.mobileLabel;
    if (document.getElementById('regAadhaarLabel')) document.getElementById('regAadhaarLabel').textContent = r.aadhaarLabel;
    if (document.getElementById('regPasswordLabel')) document.getElementById('regPasswordLabel').textContent = r.passwordLabel;
    if (document.getElementById('regAddressLabel')) document.getElementById('regAddressLabel').textContent = r.addressLabel;
    if (document.getElementById('regConfirmPasswordLabel')) document.getElementById('regConfirmPasswordLabel').textContent = r.confirmPasswordLabel;
    if (document.getElementById('regReviewBtnText')) document.getElementById('regReviewBtnText').textContent = r.reviewButton;
    if (document.getElementById('hasAccountText')) document.getElementById('hasAccountText').textContent = r.hasAccount;
    if (document.getElementById('loginLink')) document.getElementById('loginLink').textContent = r.loginHere;

    // Change Password button & modal (register page)
    if (langData.auth.login) {
      const lc = langData.auth.login;
      if (lc.changePassword) {
        if (document.getElementById('regChangePasswordBtn')) document.getElementById('regChangePasswordBtn').textContent = lc.changePassword;
        if (document.getElementById('regChangePwdModalTitle')) document.getElementById('regChangePwdModalTitle').textContent = lc.changePassword;
      }
      if (lc.oldPassword && document.getElementById('regOldPasswordLabel')) document.getElementById('regOldPasswordLabel').textContent = lc.oldPassword;
      if (lc.newPassword && document.getElementById('regNewPasswordLabel')) document.getElementById('regNewPasswordLabel').textContent = lc.newPassword;
      if (lc.savePassword && document.getElementById('regSavePwdBtn')) document.getElementById('regSavePwdBtn').textContent = lc.savePassword;
    }
    
    // Modal
    if (document.getElementById('regReviewTitle')) document.getElementById('regReviewTitle').textContent = r.modalTitle;
    if (document.getElementById('regReviewSub')) document.getElementById('regReviewSub').textContent = r.modalSubtitle;
    if (document.getElementById('regReadAloudBtn')) {
        const span = document.getElementById('regReadAloudBtn').querySelector('span');
        if (span) span.textContent = r.readAloud;
    }
    if (document.getElementById('regDownloadPdfBtn')) {
        const span = document.getElementById('regDownloadPdfBtn').querySelector('span');
        if (span) span.textContent = r.pdf;
    }
    if (document.getElementById('regFinalRegisterBtn')) {
        const span = document.getElementById('regFinalRegisterBtn').querySelector('span');
        if (span) span.textContent = r.finalRegister;
    }

    if (r.title) document.title = r.title;
  }
}

function applyDashboardTranslations() {
  if (!langData.dashboard) return;
  const d = langData.dashboard;

  // Title
  if (d.title) document.title = d.title;

  // Navbar
  if (d.nav) {
    if (document.getElementById('navTitle')) document.getElementById('navTitle').textContent = d.nav.title;
    if (document.getElementById('navForms')) document.getElementById('navForms').textContent = d.nav.forms;
    if (document.getElementById('navHowItWorks')) document.getElementById('navHowItWorks').textContent = d.nav.howItWorks;
    if (document.getElementById('navActivity')) document.getElementById('navActivity').textContent = d.nav.activity;
    if (document.getElementById('navHello')) document.getElementById('navHello').textContent = d.nav.hello;
    if (document.getElementById('navLogout')) document.getElementById('navLogout').textContent = d.nav.logout;
  }

  // Hero
  if (d.hero) {
    if (document.getElementById('heroBadge')) document.getElementById('heroBadge').textContent = d.hero.badge;
    if (document.getElementById('heroTitle')) document.getElementById('heroTitle').innerHTML = d.hero.title;
    if (document.getElementById('heroSubtitle')) document.getElementById('heroSubtitle').textContent = d.hero.subtitle;
    if (document.getElementById('heroButton')) document.getElementById('heroButton').textContent = d.hero.button;
  }

  // Forms List
  if (d.formsList) {
    if (document.getElementById('formsListTitle')) document.getElementById('formsListTitle').textContent = d.formsList.title;
    if (document.getElementById('formsListSubtitle')) document.getElementById('formsListSubtitle').textContent = d.formsList.subtitle;

    // Class based updates for multiple cards
    document.querySelectorAll('.ai-ready').forEach(el => el.textContent = d.formsList.aiReady);
    document.querySelectorAll('.open-btn').forEach(el => el.textContent = d.formsList.open);
    document.querySelectorAll('.card-desc').forEach(el => el.textContent = d.formsList.cardDesc);

    // New: Translate individual form titles
    if (d.forms) {
      document.querySelectorAll('[data-form-id]').forEach(el => {
        const formId = el.dataset.formId;
        if (d.forms[formId]) {
          el.textContent = d.forms[formId];
        }
      });
    }
  }

  // How It Works
  if (d.howItWorks) {
    if (document.getElementById('howItWorksTitle')) document.getElementById('howItWorksTitle').textContent = d.howItWorks.title;
    if (document.getElementById('howItWorksSubtitle')) document.getElementById('howItWorksSubtitle').textContent = d.howItWorks.subtitle;
    if (document.getElementById('step1Title')) document.getElementById('step1Title').textContent = d.howItWorks.step1Title;
    if (document.getElementById('step1Desc')) document.getElementById('step1Desc').textContent = d.howItWorks.step1Desc;
    if (document.getElementById('step2Title')) document.getElementById('step2Title').textContent = d.howItWorks.step2Title;
    if (document.getElementById('step2Desc')) document.getElementById('step2Desc').textContent = d.howItWorks.step2Desc;
    if (document.getElementById('step3Title')) document.getElementById('step3Title').textContent = d.howItWorks.step3Title;
    if (document.getElementById('step3Desc')) document.getElementById('step3Desc').textContent = d.howItWorks.step3Desc;
  }

  // Activity
  if (d.activity) {
    if (document.getElementById('activityTitle')) document.getElementById('activityTitle').textContent = d.activity.title;
    if (document.getElementById('activitySubtitle')) document.getElementById('activitySubtitle').textContent = d.activity.subtitle;
    if (document.getElementById('noActivityTitle')) document.getElementById('noActivityTitle').textContent = d.activity.noActivityTitle;
    if (document.getElementById('noActivityDesc')) document.getElementById('noActivityDesc').textContent = d.activity.noActivityDesc;

    document.querySelectorAll('.completed-on').forEach(el => el.textContent = d.activity.completedOn);
    document.querySelectorAll('.via').forEach(el => el.textContent = d.activity.via);
    document.querySelectorAll('.submitted-status').forEach(el => el.textContent = d.activity.submitted);
  }

  // Footer
  if (d.footer) {
    if (document.getElementById('footerRights')) document.getElementById('footerRights').textContent = d.footer.rights;
    if (document.getElementById('footerBuiltFor')) document.getElementById('footerBuiltFor').textContent = d.footer.builtFor;
  }
}

function applyLanguage() {
  if (!langData) return;

  // 1. Navbar elements
  if (document.getElementById('appTitle')) document.getElementById('appTitle').textContent = langData.appTitle;
  if (document.getElementById('brandTitle')) document.getElementById('brandTitle').textContent = langData.brandName;
  if (document.getElementById('navTitle')) document.getElementById('navTitle').textContent = langData.brandName;
  replaceText("Back", langData.back);
  replaceText("Other Applicants", langData.otherApplicants);
  replaceText("OCR", langData.ocr);

  // 2. Main header
  const isEBCPage = window.location.pathname.includes('ebc.html') || window.location.href.includes('ebc.html');
  const pageTitleEl = document.getElementById('pageTitle');
  const pageSubtitleEl = document.getElementById('pageSubtitle');

  if (pageTitleEl && langData.pageTitle) {
    if (isEBCPage) {
      // Preserve the purple span for EBC
      pageTitleEl.innerHTML = `<span class="text-primary-600">EBC</span> ${langData.pageTitle.replace("EBC", "").trim()}`;
    } else {
      pageTitleEl.textContent = langData.pageTitle;
    }
  }
  if (pageSubtitleEl && langData.pageSubtitle) {
    pageSubtitleEl.textContent = langData.pageSubtitle;
  }

  // 3. Profile completeness section
  if (document.getElementById('completenessTitle')) {
    document.getElementById('completenessTitle').textContent = langData.profileCompleteness;
  } else {
    replaceText("Profile Completeness", langData.profileCompleteness);
  }

  if (document.getElementById('completenessSub')) {
    document.getElementById('completenessSub').textContent = langData.completeAllSteps;
  } else {
    replaceText("Complete all steps to finish registration", langData.completeAllSteps);
  }

  // 4. Progress steps
  // 4. Progress steps & 5. Steps content (EBC ONLY)
  if (document.getElementById('ebcForm')) {
    const stepMap = {
      1: { main: langData.steps.personal, sub: langData.stepLabels.information },
      2: { main: langData.steps.address, sub: langData.stepLabels.information },
      3: { main: langData.steps.other, sub: langData.stepLabels.information },
      4: { main: langData.steps.current, sub: langData.stepLabels.course },
      5: { main: langData.steps.past, sub: langData.stepLabels.qualification },
      6: { main: langData.steps.hostel, sub: langData.stepLabels.bank }
    };

    document.querySelectorAll(".step").forEach(step => {
      const num = step.dataset.step;
      const spans = step.querySelectorAll(".step-text");
      if (!stepMap[num] || spans.length < 2) return;

      spans[0].textContent = stepMap[num].main;
      spans[1].textContent = stepMap[num].sub;
    });

    // 5. Steps content
    document.querySelectorAll('.form-step-content').forEach(step => {
      const stepNum = step.dataset.step;
      const titleEl = step.querySelector('h3.text-2xl');
      const subtitleEl = step.querySelector('p.text-gray-600');

      if (titleEl && subtitleEl) {
        if ((stepNum === "1") && langData.stepTitles) {
          titleEl.textContent = langData.stepTitles.personalDetails;
          subtitleEl.textContent = langData.stepTitles.personalSubtitle;
        } else if ((stepNum === "2") && langData.stepTitles) {
          titleEl.textContent = langData.stepTitles.addressInfo;
          subtitleEl.textContent = langData.stepTitles.addressSubtitle;
        } else if ((stepNum === "3") && langData.stepTitles) {
          titleEl.textContent = langData.stepTitles.otherInfo;
          subtitleEl.textContent = langData.stepTitles.otherSubtitle;
        } else if ((stepNum === "4") && langData.stepTitles) {
          titleEl.textContent = langData.stepTitles.currentCourse;
          subtitleEl.textContent = langData.stepTitles.currentSubtitle;
        } else if ((stepNum === "5") && langData.stepTitles) {
          titleEl.textContent = langData.stepTitles.pastQualification;
          subtitleEl.textContent = langData.stepTitles.pastSubtitle;
        } else if ((stepNum === "6") && langData.stepTitles) {
          titleEl.textContent = langData.stepTitles.hostelBank;
          subtitleEl.textContent = langData.stepTitles.hostelSubtitle;
        }
      }
    });
  }

  // --- GATE Form Specific Translations ---
  if (document.getElementById('gateForm') && langData.gateForm) {
    const g = langData.gateForm;

    // 1. Navigation & Header
    if (document.getElementById('gateNavTitle')) document.getElementById('gateNavTitle').textContent = g.navTitle;
    if (document.getElementById('gateNavSubtitle')) document.getElementById('gateNavSubtitle').textContent = g.navSubtitle;
    if (document.getElementById('gateOtherApplicants')) document.getElementById('gateOtherApplicants').textContent = g.otherApplicants;
    if (document.getElementById('gateOcrScanText')) document.getElementById('gateOcrScanText').textContent = g.ocrBtn;
    if (document.getElementById('gateRegStatus')) document.getElementById('gateRegStatus').textContent = g.regStatus;
    if (document.getElementById('gateCompleteApp')) document.getElementById('gateCompleteApp').textContent = g.completeApp;

    // 2. Stepper Labels
    if (g.steps) {
      if (document.getElementById('gateStep1Stepper')) document.getElementById('gateStep1Stepper').textContent = g.steps.registration;
      if (document.getElementById('gateStep2Stepper')) document.getElementById('gateStep2Stepper').textContent = g.steps.personal;
      if (document.getElementById('gateStep3Stepper')) document.getElementById('gateStep3Stepper').textContent = g.steps.identity;
      if (document.getElementById('gateStep4Stepper')) document.getElementById('gateStep4Stepper').textContent = g.steps.academic;
      if (document.getElementById('gateStep5Stepper')) document.getElementById('gateStep5Stepper').textContent = g.steps.exam;
      if (document.getElementById('gateStep6Stepper')) document.getElementById('gateStep6Stepper').textContent = g.steps.finish;
    }

    // 3. Section Titles & Subtitles
    if (g.sections) {
      if (document.getElementById('gateStep1Title')) document.getElementById('gateStep1Title').textContent = g.sections.account;
      if (document.getElementById('gateStep1Sub')) document.getElementById('gateStep1Sub').textContent = g.sections.accountSub;
      if (document.getElementById('gateStep2Title')) document.getElementById('gateStep2Title').textContent = g.sections.personal;
      if (document.getElementById('gateStep2Sub')) document.getElementById('gateStep2Sub').textContent = g.sections.personalSub;
      if (document.getElementById('gateStep3Title')) document.getElementById('gateStep3Title').textContent = g.sections.identity;
      if (document.getElementById('gateStep3Sub')) document.getElementById('gateStep3Sub').textContent = g.sections.identitySub;
      if (document.getElementById('gateStep4Title')) document.getElementById('gateStep4Title').textContent = g.sections.academic;
      if (document.getElementById('gateStep4Sub')) document.getElementById('gateStep4Sub').textContent = g.sections.academicSub;
      if (document.getElementById('gateStep5Title')) document.getElementById('gateStep5Title').textContent = g.sections.exam;
      if (document.getElementById('gateStep5Sub')) document.getElementById('gateStep5Sub').textContent = g.sections.examSub;
      if (document.getElementById('gateStep6Title')) document.getElementById('gateStep6Title').textContent = g.sections.finish;
      if (document.getElementById('gateStep6Sub')) document.getElementById('gateStep6Sub').textContent = g.sections.finishSub;
    }

    // 4. Fields & Labels
    if (g.fields) {
      replaceLabel("First Name", g.fields.firstName);
      replaceLabel("Middle Name", g.fields.middleName);
      replaceLabel("Last Name", g.fields.lastName);
      replaceLabel("Email ID", g.fields.email);
      replaceLabel("Mobile Number", g.fields.mobile);
      replaceLabel("Confirm Password", g.fields.confirmPassword);
      replaceLabel("Password", g.fields.password);
      replaceLabel("Full Name (As per ID)", g.fields.fullName);
      replaceLabel("Gender", g.fields.gender);
      replaceLabel("Date of Birth", g.fields.dob);
      replaceLabel("Nationality", g.fields.nationality);
      replaceLabel("Category", g.fields.category);
      replaceLabel("Person with Disability (PwD)", g.fields.pwd);
      replaceLabel("PwD Type", g.fields.pwdType);
      replaceLabel("Photo Identity Document", g.fields.idType);
      replaceLabel("ID Number", g.fields.idNumber);
      replaceLabel("Correspondence Address", g.fields.address);
      replaceLabel("Address Line 1", g.fields.addr1);
      replaceLabel("Address Line 2", g.fields.addr2);
      replaceLabel("City / Town", g.fields.city);
      replaceLabel("District", g.fields.district);
      replaceLabel("State / UT", g.fields.state);
      replaceLabel("PIN Code", g.fields.pincode);
      replaceLabel("Qualifying Degree", g.fields.degree);
      replaceLabel("Discipline / Stream", g.fields.stream);
      replaceLabel("Year of Passing", g.fields.passingYear);
      replaceLabel("College / University", g.fields.college);
      replaceLabel("College City", g.fields.collegeCity);
      replaceLabel("College State", g.fields.collegeState);
      replaceLabel("Primary GATE Paper", g.fields.paper1);
      replaceLabel("Second Paper (Optional)", g.fields.paper2);
      replaceLabel("Exam City Choices", g.fields.examChoices);
      replaceLabel("Photograph", g.fields.photo);
      replaceLabel("Signature", g.fields.sign);
      if (document.getElementById('gateFeeLabel')) document.getElementById('gateFeeLabel').textContent = g.fields.fee;
      if (document.getElementById('finalDeclTitle')) document.getElementById('finalDeclTitle').textContent = g.fields.declaration;
      if (document.getElementById('declarationText')) document.getElementById('declarationText').textContent = g.fields.declText;
    }

    // 5. Placeholders
    if (g.placeholders) {
      replacePlaceholder("John", g.placeholders.first);
      replacePlaceholder("Optional", g.placeholders.middle);
      replacePlaceholder("Doe", g.placeholders.last);
      replacePlaceholder("john.doe@example.com", g.placeholders.email);
      replacePlaceholder("10-digit #", g.placeholders.mobile);
      replacePlaceholder("Min 8 characters", g.placeholders.password);
      replacePlaceholder("Repeat password", g.placeholders.confirm);
      replacePlaceholder("Complete legal name", g.placeholders.full);
      replacePlaceholder("Enter ID Number", g.placeholders.idNo);
      replacePlaceholder("Address Line 1", g.placeholders.addr1);
      replacePlaceholder("Line 2 (Optional)", g.placeholders.addr2);
      replacePlaceholder("Mumbai", g.placeholders.city);
      replacePlaceholder("Nagpur", g.placeholders.district);
      replacePlaceholder("Maharashtra", g.placeholders.state);
      replacePlaceholder("400001", g.placeholders.pincode);
      replacePlaceholder("YYYY", g.placeholders.year);
      replacePlaceholder("Institution Name", g.placeholders.college);
      replacePlaceholder("City name", g.placeholders.cCity);
      replacePlaceholder("State name", g.placeholders.cState);

      // Select placeholders
      if (document.getElementById('gateSelectGender')) document.getElementById('gateSelectGender').textContent = g.placeholders.gender;
      if (document.getElementById('gateSelectDisability')) document.getElementById('gateSelectDisability').textContent = g.placeholders.disability;
      if (document.getElementById('gateSelectBranch')) document.getElementById('gateSelectBranch').textContent = g.placeholders.branch;
      if (document.getElementById('gateSelectExamPaper1')) document.getElementById('gateSelectExamPaper1').textContent = g.placeholders.examPaper;
      if (document.getElementById('gateSelectExamPaper2')) document.getElementById('gateSelectExamPaper2').textContent = g.placeholders.examPaper;
      document.querySelectorAll('.gateSelectCity').forEach(el => el.textContent = g.placeholders.selectCity);
      if (document.getElementById('gatePhotoHint')) document.getElementById('gatePhotoHint').textContent = g.placeholders.jpgOnly;
      if (document.getElementById('gateSignHint')) document.getElementById('gateSignHint').textContent = g.placeholders.jpgOnly;
    }

    // 6. Payment Info
    if (g.payment) {
      if (document.getElementById('gateSecureGateway')) document.getElementById('gateSecureGateway').textContent = g.payment.secure;
      if (document.getElementById('gatePaymentModeLabel')) document.getElementById('gatePaymentModeLabel').textContent = g.payment.mode;
      if (document.getElementById('gatePaymentModeValue')) document.getElementById('gatePaymentModeValue').textContent = g.payment.upi;
      if (document.getElementById('gateStatusLabel')) document.getElementById('gateStatusLabel').textContent = g.payment.status;
      if (document.getElementById('gateStatusValue')) document.getElementById('gateStatusValue').textContent = g.payment.pending;
      if (document.getElementById('gateReferenceLabel')) document.getElementById('gateReferenceLabel').textContent = g.payment.reference;
    }

    // 7. Buttons
    if (g.buttons) {
      const gPrev = document.getElementById('gatePrevText');
      if (gPrev) gPrev.textContent = g.buttons.previous;
      const gNext = document.getElementById('gateNextText');
      if (gNext) gNext.textContent = g.buttons.next;
      const gSubmit = document.getElementById('gateSubmitText');
      if (gSubmit) gSubmit.textContent = g.buttons.submit;
    }

    // 8. Modal
    if (g.modal) {
      if (document.getElementById('gateReviewTitle')) document.getElementById('gateReviewTitle').textContent = g.modal.title;
      if (document.getElementById('gateReviewSubtitle')) document.getElementById('gateReviewSubtitle').textContent = g.modal.subtitle;
      if (document.getElementById('gateReadAloudBtn')) {
        const span = document.getElementById('gateReadAloudBtn').querySelector('span');
        if (span) span.textContent = g.modal.readAloud;
      }
      if (document.getElementById('gateDownloadPdfBtn')) {
        const span = document.getElementById('gateDownloadPdfBtn').querySelector('span');
        if (span) span.textContent = g.modal.download;
      }
      if (document.getElementById('gateFinalSubmitBtn')) {
        const span = document.getElementById('gateFinalSubmitBtn').querySelector('span');
        if (span) span.textContent = g.modal.confirm;
      }
    }

    // 9. Options (Dropdowns)
    if (langData.gateOptions) {
      const o = langData.gateOptions;
      updateSelectOptions('gender', o.gender);
      updateSelectOptions('nationality', o.nationality);
      updateSelectOptions('category', o.category);
      updateSelectOptions('is_pwd', o.yesNo);
      updateSelectOptions('pwd_type', o.pwdType);
      updateSelectOptions('id_type', o.idType);
      updateSelectOptions('degree', o.degree);
      updateSelectOptions('stream', o.stream);
      updateSelectOptions('gate_paper1', o.paper1);
      updateSelectOptions('gate_paper2', o.paper2);

      // Re-trigger city choice update if defined in current page (gate.html)
      if (typeof window.updateCityChoices === 'function') {
        window.updateCityChoices();
      }
    }
  }

  // --- Udyam Form Specific Translations ---
  if (document.getElementById('udyamForm') && langData.udyamForm) {
    const u = langData.udyamForm;
    if (document.getElementById('udyamNavTitle')) document.getElementById('udyamNavTitle').textContent = u.navTitle;
    if (document.getElementById('udyamNavSubtitle')) document.getElementById('udyamNavSubtitle').textContent = u.navSubtitle;
    if (document.getElementById('udyamOtherApplicants')) document.getElementById('udyamOtherApplicants').textContent = u.otherApplicants;
    if (document.getElementById('udyamOcrBtn')) document.getElementById('udyamOcrBtn').textContent = u.ocrBtn;
    if (document.getElementById('udyamRegStatus')) document.getElementById('udyamRegStatus').textContent = u.regStatus;
    if (document.getElementById('udyamCompleteApp')) document.getElementById('udyamCompleteApp').textContent = u.completeApp;

    // Stepper
    if (u.steps) {
      if (document.getElementById('udyamStep1Stepper')) document.getElementById('udyamStep1Stepper').textContent = u.steps.verification;
      if (document.getElementById('udyamStep2Stepper')) document.getElementById('udyamStep2Stepper').textContent = u.steps.enterprise;
      if (document.getElementById('udyamStep3Stepper')) document.getElementById('udyamStep3Stepper').textContent = u.steps.location;
      if (document.getElementById('udyamStep4Stepper')) document.getElementById('udyamStep4Stepper').textContent = u.steps.business;
      if (document.getElementById('udyamStep5Stepper')) document.getElementById('udyamStep5Stepper').textContent = u.steps.activity;
      if (document.getElementById('udyamStep6Stepper')) document.getElementById('udyamStep6Stepper').textContent = u.steps.finish;
    }

    // Titles
    if (u.sections) {
      if (document.getElementById('udyamStep1Title')) document.getElementById('udyamStep1Title').textContent = u.sections.verification;
      if (document.getElementById('udyamStep1Sub')) document.getElementById('udyamStep1Sub').textContent = u.sections.verificationSub;
      if (document.getElementById('udyamStep2Title')) document.getElementById('udyamStep2Title').textContent = u.sections.enterprise;
      if (document.getElementById('udyamStep2Sub')) document.getElementById('udyamStep2Sub').textContent = u.sections.enterpriseSub;
      if (document.getElementById('udyamStep3Title')) document.getElementById('udyamStep3Title').textContent = u.sections.location;
      if (document.getElementById('udyamStep3Sub')) document.getElementById('udyamStep3Sub').textContent = u.sections.locationSub;
      if (document.getElementById('udyamStep4Title')) document.getElementById('udyamStep4Title').textContent = u.sections.business;
      if (document.getElementById('udyamStep4Sub')) document.getElementById('udyamStep4Sub').textContent = u.sections.businessSub;
      if (document.getElementById('udyamStep5Title')) document.getElementById('udyamStep5Title').textContent = u.sections.activity;
      if (document.getElementById('udyamStep5Sub')) document.getElementById('udyamStep5Sub').textContent = u.sections.activitySub;
      if (document.getElementById('udyamStep6Title')) document.getElementById('udyamStep6Title').textContent = u.sections.finish;
      if (document.getElementById('udyamStep6Sub')) document.getElementById('udyamStep6Sub').textContent = u.sections.finishSub;
    }

    // Declaration
    if (document.getElementById('udyamSelfDeclTitle')) document.getElementById('udyamSelfDeclTitle').textContent = u.declarationTitle || "Self Declaration";
    if (document.getElementById('udyamSelfDeclText')) document.getElementById('udyamSelfDeclText').textContent = u.declarationText;

    // Review Modal
    if (u.modal) {
      if (document.getElementById('udyamReviewTitle')) document.getElementById('udyamReviewTitle').textContent = u.modal.title;
      if (document.getElementById('udyamReviewSub')) document.getElementById('udyamReviewSub').textContent = u.modal.subtitle;
      if (document.getElementById('udyamReadAloudBtn')) {
        const span = document.getElementById('udyamReadAloudBtn').querySelector('span');
        if (span) span.textContent = u.modal.readAloud;
      }
      if (document.getElementById('udyamDownloadPdfBtn')) {
        const span = document.getElementById('udyamDownloadPdfBtn').querySelector('span');
        if (span) span.textContent = u.modal.download;
      }
      if (document.getElementById('udyamFinalSubmitBtn')) {
        const span = document.getElementById('udyamFinalSubmitBtn').querySelector('span');
        if (span) span.textContent = u.modal.confirm;
      }
    }

    if (u.buttons) {
      if (document.getElementById('udyamSubmitText')) document.getElementById('udyamSubmitText').textContent = u.buttons.submit;
    }

    // --- Udyam Fields & Dropdowns ---
    if (u.fields) {
      const updateLabelById = (id, text, withAsterisk = false) => {
        const el = document.getElementById(id);
        if (!el) return false;
        if (withAsterisk) el.innerHTML = `${text} <span class="text-danger-600">*</span>`;
        else el.textContent = text;
        return true;
      };

      updateLabelById('udyamLabelEnterpriseName', u.fields.enterpriseName, true);
      updateLabelById('udyamLabelSocialCategory', u.fields.socialCategory, true);
      updateLabelById('udyamLabelGender', u.fields.gender, true);
      updateLabelById('udyamLabelSpeciallyAbled', u.fields.speciallyAbled, true);
      
      updateLabelById('udyamLabelFlat', u.fields.flat, true);
      updateLabelById('udyamLabelBuilding', u.fields.building);
      updateLabelById('udyamLabelStreet', u.fields.road, true);
      updateLabelById('udyamLabelCity', u.fields.town, true);
      updateLabelById('udyamLabelState', u.fields.state, true);
      updateLabelById('udyamLabelDistrict', u.fields.district, true);
      updateLabelById('udyamLabelSubdistrict', u.fields.subdistrict, true);
      updateLabelById('udyamLabelPIN', u.fields.pin, true);
      updateLabelById('udyamLabelMobile', u.fields.mobile, true);
      updateLabelById('udyamLabelEmail', u.fields.email, true);
      
      updateLabelById('udyamLabelCommencementDate', u.fields.commencementDate, true);
      updateLabelById('udyamLabelPrevReg', u.fields.prevReg);
      if (document.getElementById('udyamBankHeader')) document.getElementById('udyamBankHeader').textContent = u.fields.bankHeader;
      updateLabelById('udyamLabelBankName', u.fields.bankName, true);
      updateLabelById('udyamLabelIFSC', u.fields.ifsc, true);
      updateLabelById('udyamLabelAccountNo', u.fields.accountNo, true);
      
      updateLabelById('udyamLabelMainActivity', u.fields.mainActivity, true);
      if (document.getElementById('udyamNICHeader')) document.getElementById('udyamNICHeader').textContent = u.fields.nicHeader;
      updateLabelById('udyamLabelNIC2', u.fields.nic2, true);
      updateLabelById('udyamLabelNIC4', u.fields.nic4, true);
      updateLabelById('udyamLabelNIC5', u.fields.nic5, true);
      
      if (document.getElementById('udyamEmpHeader')) document.getElementById('udyamEmpHeader').textContent = u.fields.empHeader || "Persons Employed";
      updateLabelById('udyamLabelEmpMale', u.fields.empMale || "Male", true);
      updateLabelById('udyamLabelEmpFemale', u.fields.empFemale || "Female", true);
      updateLabelById('udyamLabelEmpOthers', u.fields.empOthers || "Others", true);
      
      if (document.getElementById('udyamInvHeader')) document.getElementById('udyamInvHeader').textContent = u.fields.invHeader || "Investment & Turnover";
      updateLabelById('udyamLabelInvestment', u.fields.investment, true);
      updateLabelById('udyamLabelTurnover', u.fields.turnover, true);
    }

    // --- Udyam Dropdown Options ---
    if (langData.udyamOptions) {
      const o = langData.udyamOptions;
      const ph = langData.placeholders || {};
      
      updateSelectOptions('social_category', [ph.selectCategory || "Select"].concat(o.socialCategory));
      updateSelectOptions('gender', [ph.selectGender || "Select"].concat(o.gender));
      updateSelectOptions('specially_abled', [ph.selectOption || "Select"].concat(o.yesNo));
      updateSelectOptions('main_activity', [ph.selectActivity || "Select"].concat(o.mainActivity));
    }
  }


  // --- EBC Form Specific Translations ---
  if (document.getElementById('ebcForm')) {
    const e = langData;

    // Helper for labels
    const updateLabel = (forId, newText) => {
      const label = document.querySelector(`label[for="${forId}"]`);
      if (!label || !newText) return;
      let textNode = Array.from(label.childNodes).find(n => n.nodeType === 3 && n.textContent.trim().length > 0);
      if (textNode) {
        textNode.textContent = newText + " ";
      } else {
        if (label.firstChild) {
          const t = document.createTextNode(newText + " ");
          label.insertBefore(t, label.firstChild);
        } else {
          label.textContent = newText;
        }
      }
    };

    // 1. Font Family
    const lang = document.getElementById('languageSelect') ? document.getElementById('languageSelect').value : 'en';
    if (lang === 'hi' || lang === 'mr') {
      document.body.classList.add('font-devanagari');
      document.body.style.fontFamily = "'Noto Sans Devanagari', 'Inter', sans-serif";
    } else {
      document.body.classList.remove('font-devanagari');
      document.body.style.fontFamily = "'Inter', sans-serif";
    }

    // 2. Section Headers
    if (document.getElementById('ebcNavTitle')) document.getElementById('ebcNavTitle').textContent = langData.appTitle || "EBC";
    if (document.getElementById('ebcNavSubtitle')) document.getElementById('ebcNavSubtitle').textContent = langData.ebcNavSubtitle || "Scholarship Portal";
    if (document.getElementById('ebcOcrBtn')) document.getElementById('ebcOcrBtn').textContent = langData.ocr || "OCR Scan";
    if (document.getElementById('ebcOtherAppsText')) document.getElementById('ebcOtherAppsText').textContent = langData.otherApplicants || "Other Applicants";
    if (document.getElementById('ebcMainTitle')) document.getElementById('ebcMainTitle').textContent = langData.pageTitle || "EBC Registration";
    if (document.getElementById('ebcMainSubtitle')) {
      const icon = '<i class="fas fa-info-circle text-primary-500 mr-2"></i>';
      document.getElementById('ebcMainSubtitle').innerHTML = icon + (langData.pageSubtitle || "Fill the form using voice or keyboard. Fields with * are mandatory.");
    }
    if (document.getElementById('ebcProgressLabel')) document.getElementById('ebcProgressLabel').textContent = langData.profileCompleteness || "Overall Progress";
    if (document.getElementById('ebcProgressTitle')) document.getElementById('ebcProgressTitle').textContent = langData.progressTitle || "Application Progress";

    if (e.stepTitles) {
      if (document.getElementById('personalTitle')) document.getElementById('personalTitle').textContent = e.stepTitles.personalDetails;
      if (document.getElementById('personalSub')) document.getElementById('personalSub').textContent = e.stepTitles.personalSubtitle;
      if (document.getElementById('addressTitle')) document.getElementById('addressTitle').textContent = e.stepTitles.addressInfo;
      if (document.getElementById('addressSub')) document.getElementById('addressSub').textContent = e.stepTitles.addressSubtitle;
      if (document.getElementById('otherTitle')) document.getElementById('otherTitle').textContent = e.stepTitles.otherInfo;
      if (document.getElementById('otherSub')) document.getElementById('otherSub').textContent = e.stepTitles.otherSubtitle;
      if (document.getElementById('currentTitle')) document.getElementById('currentTitle').textContent = e.stepTitles.currentCourse;
      if (document.getElementById('currentSub')) document.getElementById('currentSub').textContent = e.stepTitles.currentSubtitle;
      if (document.getElementById('pastTitle')) document.getElementById('pastTitle').textContent = e.stepTitles.pastQualification;
      if (document.getElementById('pastSub')) document.getElementById('pastSub').textContent = e.stepTitles.pastSubtitle;
      if (document.getElementById('hostelTitle')) document.getElementById('hostelTitle').textContent = e.stepTitles.hostelBank;
      if (document.getElementById('hostelSub')) document.getElementById('hostelSub').textContent = e.stepTitles.hostelSubtitle;
    }

    // 3. Fields
    if (e.fields) {
      const updateLabelById = (id, text, withAsterisk = false) => {
        const el = document.getElementById(id);
        if (!el) return false;
        if (withAsterisk) el.innerHTML = `${text} <span class="text-danger-600">*</span>`;
        else el.textContent = text;
        return true;
      };

      if (!updateLabelById('ebcLabelFullName', e.fields.fullName, true)) updateLabel('full_name', e.fields.fullName);
      if (!updateLabelById('ebcLabelFatherName', e.fields.fatherName)) updateLabel('father_name', e.fields.fatherName);
      if (!updateLabelById('ebcLabelMotherName', e.fields.motherName)) updateLabel('mother_name', e.fields.motherName);
      if (!updateLabelById('ebcLabelGender', e.fields.gender, true)) updateLabel('gender', e.fields.gender);
      if (!updateLabelById('ebcLabelDOB', e.fields.dob, true)) updateLabel('dob', e.fields.dob);
      if (!updateLabelById('ebcLabelMobile', e.fields.mobile, true)) updateLabel('mobile', e.fields.mobile);
      if (!updateLabelById('ebcLabelEmail', e.fields.email, true)) updateLabel('email', e.fields.email);
      if (!updateLabelById('ebcLabelAadhaar', e.fields.aadhaar, true)) updateLabel('aadhaar', e.fields.aadhaar);
      if (!updateLabelById('ebcLabelPAN', e.fields.pan)) updateLabel('pan', e.fields.pan);
      if (!updateLabelById('ebcLabelCategory', e.fields.category, true)) updateLabel('category', e.fields.category);
      if (!updateLabelById('ebcLabelAnnualIncome', e.fields.annualIncome, true)) updateLabel('annual_income', e.fields.annualIncome);
      if (!updateLabelById('ebcLabelIncomeCertificate', e.fields.incomeCertificate, true)) updateLabel('income_certificate', e.fields.incomeCertificate);

      if (!updateLabelById('ebcLabelAddress1', e.fields.permAddress1, true)) updateLabel('perm_addr1', e.fields.permAddress1);
      if (!updateLabelById('ebcLabelAddress2', e.fields.permAddress2)) updateLabel('perm_addr2', e.fields.permAddress2);
      if (!updateLabelById('ebcLabelState', e.fields.state, true)) updateLabel('stateSelect', e.fields.state);
      if (!updateLabelById('ebcLabelDistrict', e.fields.district, true)) updateLabel('districtSelect', e.fields.district);
      if (!updateLabelById('ebcLabelSubdistrict', e.fields.subdistrict, true)) updateLabel('subdistrictSelect', e.fields.subdistrict);
      if (!updateLabelById('ebcLabelCity', e.fields.city, true)) updateLabel('perm_city', e.fields.city);
      if (!updateLabelById('ebcLabelPincode', e.fields.pincode, true)) updateLabel('perm_pincode', e.fields.pincode);

      if (!updateLabelById('ebcLabelOrphan', e.fields.orphan, true)) replaceLabel("Are you an Orphan?", e.fields.orphan);
      if (!updateLabelById('ebcLabelReligion', e.fields.religion, true)) replaceLabel("Religion", e.fields.religion);
      if (!updateLabelById('ebcLabelMaritalStatus', e.fields.maritalStatus, true)) replaceLabel("Marital Status", e.fields.maritalStatus);
      if (!updateLabelById('ebcLabelSalaried', e.fields.salaried, true)) replaceLabel("Are you Salaried / Working?", e.fields.salaried);
      if (!updateLabelById('ebcLabelHostellerCurrent', e.fields.currentHosteller, true)) replaceLabel("Are you a Hosteller currently?", e.fields.currentHosteller);
      if (!updateLabelById('ebcLabelPrevScholarship', e.fields.prevScholarship, true)) replaceLabel("Any govt scholarship received earlier?", e.fields.prevScholarship);
      if (!updateLabelById('ebcLabelPrevSchCert', e.fields.prevScholarshipCert)) updateLabel('prev_sch_cert', e.fields.prevScholarshipCert);
      
      // Step 3 Dropdowns
      updateSelectOptions('religion', e.options.religion);
      updateSelectOptions('marital_status', e.options.maritalStatus);
      const yn = [e.options.yesNo[0], e.options.yesNo[1]]; // Select, No, Yes? Wait, yesNo in en.json is ["No", "Yes"]
      // In ebc.html: <option value="">Select</option> <option>No</option> <option>Yes</option>
      const ynSelect = ["Select", e.options.yesNo[0], e.options.yesNo[1]]; 
      // I'll make a helper for Yes/No with "Select"
      const getYN = (selText) => [selText, e.options.yesNo[0], e.options.yesNo[1]];
      
      updateSelectOptions('is_salaried', getYN(e.options.maritalStatus[0])); // "Select" or "चुनें"
      updateSelectOptions('is_hosteller_current', getYN(e.options.maritalStatus[0]));
      updateSelectOptions('prev_scholarship', getYN(e.options.maritalStatus[0]));
      updateSelectOptions('is_orphan', getYN(e.options.maritalStatus[0]));

      if (!updateLabelById('ebcLabelCollegeName', e.fields.collegeName, true)) updateLabel('college_name', e.fields.collegeName);
      if (!updateLabelById('ebcLabelCollegeCode', e.fields.collegeCode)) updateLabel('college_code', e.fields.collegeCode);
      if (!updateLabelById('ebcLabelCourseName', e.fields.courseName, true)) updateLabel('course_name', e.fields.courseName);
      if (!updateLabelById('ebcLabelCourseType', e.fields.courseType, true)) updateLabel('course_type', e.fields.courseType);
      if (!updateLabelById('ebcLabelYearStudy', e.fields.yearStudy, true)) updateLabel('year_study', e.fields.yearStudy);
      if (!updateLabelById('ebcLabelAdmissionMode', e.fields.admissionMode, true)) updateLabel('admission_mode', e.fields.admissionMode);
      if (!updateLabelById('ebcLabelFeePaid', e.fields.feePaid, true)) updateLabel('fee_paid', e.fields.feePaid);
      if (!updateLabelById('ebcLabelFeeReceipt', e.fields.feeReceipt, true)) updateLabel('fee_receipt', e.fields.feeReceipt);
      
      const selText = e.options.maritalStatus[0]; // "Select" or "चुनें"
      updateSelectOptions('course_type', [selText].concat(e.options.courseType));
      updateSelectOptions('year_study', [selText].concat(e.options.yearStudy));

      if (!updateLabelById('ebcLabelLastExam', e.fields.lastExam, true)) updateLabel('last_exam', e.fields.lastExam);
      if (!updateLabelById('ebcLabelBoard', e.fields.boardUniversity, true)) updateLabel('board_university', e.fields.boardUniversity);
      if (!updateLabelById('ebcLabelPassingYear', e.fields.passingYear, true)) updateLabel('passing_year', e.fields.passingYear);
      if (!updateLabelById('ebcLabelMarks', e.fields.marks, true)) updateLabel('marks', e.fields.marks);
      if (!updateLabelById('ebcLabelMarksheet', e.fields.marksheet, true)) updateLabel('marksheet', e.fields.marksheet);

      if (!updateLabelById('ebcLabelNeedHostel', e.fields.needHostel, true)) replaceLabel("Require Hostel?", e.fields.needHostel);
      if (!updateLabelById('ebcLabelHostelName', e.fields.hostelName)) updateLabel('hostel_name', e.fields.hostelName);
      if (!updateLabelById('ebcLabelHostelFee', e.fields.hostelFee)) updateLabel('hostel_fee', e.fields.hostelFee);

      if (!updateLabelById('ebcLabelBankHolder', e.fields.bankHolder, true)) updateLabel('bank_holder', e.fields.bankHolder);
      if (!updateLabelById('ebcLabelBankName', e.fields.bankName, true)) updateLabel('bank_name', e.fields.bankName);
      if (!updateLabelById('ebcLabelBankBranch', e.fields.bankBranch, true)) updateLabel('bank_branch', e.fields.bankBranch);
      if (!updateLabelById('ebcLabelIFSC', e.fields.ifsc, true)) updateLabel('ifsc', e.fields.ifsc);
      if (!updateLabelById('ebcLabelAccountNo', e.fields.accountNo, true)) updateLabel('account_no', e.fields.accountNo);
      if (!updateLabelById('ebcLabelPassbook', e.fields.passbook, true)) updateLabel('passbook', e.fields.passbook);

      if (!updateLabelById('ebcLabelDeclaration', e.fields.declText, true)) replaceLabel("I hereby declare that the information provided is true and correct", e.fields.declText);
      updateLabel('declaration', e.fields.finalDeclaration || e.messages.finalDeclaration);
    }

    // 4. Stepper & Buttons
    if (langData.steps && langData.stepLabels) {
      if (document.getElementById('ebcStep1Label')) document.getElementById('ebcStep1Label').innerText = langData.steps.personal + "\n" + langData.stepLabels.information;
      if (document.getElementById('ebcStep2Label')) document.getElementById('ebcStep2Label').innerText = langData.steps.address + "\n" + langData.stepLabels.information;
      if (document.getElementById('ebcStep3Label')) document.getElementById('ebcStep3Label').innerText = langData.steps.other + "\n" + langData.stepLabels.information;
      if (document.getElementById('ebcStep4Label')) document.getElementById('ebcStep4Label').innerText = langData.steps.current + "\n" + langData.stepLabels.course;
      if (document.getElementById('ebcStep5Label')) document.getElementById('ebcStep5Label').innerText = langData.steps.past + "\n" + langData.stepLabels.qualification;
      if (document.getElementById('ebcStep6Label')) document.getElementById('ebcStep6Label').innerText = langData.steps.hostel + "\n" + langData.stepLabels.bank;
    }

    if (langData.buttons) {
      if (document.getElementById('ebcPrevText')) document.getElementById('ebcPrevText').textContent = langData.buttons.previous;
      if (document.getElementById('ebcNextText')) document.getElementById('ebcNextText').textContent = langData.buttons.next;
      if (document.getElementById('ebcSubmitText')) document.getElementById('ebcSubmitText').textContent = langData.buttons.submit;
    }

    // 5. Placeholders
    if (e.placeholders) {
      const setPh = (id, text) => { if (document.getElementById(id)) document.getElementById(id).placeholder = text; };
      setPh('full_name', e.placeholders.fullName);
      setPh('father_name', e.placeholders.fatherName);
      setPh('mother_name', e.placeholders.motherName);
      setPh('mobile', e.placeholders.mobile);
      setPh('email', e.placeholders.email);
      setPh('aadhaar', e.placeholders.aadhaar);
      setPh('pan', e.placeholders.pan);
      setPh('annual_income', e.placeholders.annualIncome);

      // Dropdowns
      if (document.getElementById('stateBtn')) {
        const btn = document.getElementById('stateBtn');
        if (!btn.dataset.selected) {
          if (!btn.dataset.original) btn.dataset.original = 'Select State';
          btn.textContent = e.placeholders.selectState;
        }
      }
      if (document.getElementById('districtBtn')) {
        const btn = document.getElementById('districtBtn');
        if (!btn.dataset.selected) {
          if (!btn.dataset.original) btn.dataset.original = 'Select District';
          btn.textContent = e.placeholders.selectDistrict;
        }
      }
      if (document.getElementById('subdistrictBtn')) {
        const btn = document.getElementById('subdistrictBtn');
        if (!btn.dataset.selected) {
          if (!btn.dataset.original) btn.dataset.original = 'Select Sub-District';
          btn.textContent = e.placeholders.selectSubdistrict;
        }
      }

      // Search placeholders
      setPh('stateSearch', e.placeholders.searchState);
      setPh('districtSearch', e.placeholders.searchDistrict);
      setPh('subdistrictSearch', e.placeholders.searchSubdistrict);
    }

    // 5. Review Modal
    if (e.modal) {
      if (document.getElementById('ebcReviewTitle')) document.getElementById('ebcReviewTitle').textContent = e.modal.title;
      if (document.getElementById('ebcReviewSub')) document.getElementById('ebcReviewSub').textContent = e.modal.subtitle;
      if (document.getElementById('ebcReadAloudBtn'))
        document.getElementById('ebcReadAloudBtn').querySelector('span').textContent = e.modal.readAloud;
      if (document.getElementById('ebcDownloadPdfBtn'))
        document.getElementById('ebcDownloadPdfBtn').querySelector('span').textContent = e.modal.pdf || "Save PDF";
      if (document.getElementById('ebcFinalSubmitBtn'))
        document.getElementById('ebcFinalSubmitBtn').querySelector('span').textContent = e.modal.confirm;
    }
  }

  // PAN Form Specific Translations
  if (document.getElementById('panForm') && langData.panForm) {
    const p = langData.panForm;

    // 1. Header & Navbar
    if (document.getElementById('panNavTitle')) document.getElementById('panNavTitle').textContent = p.navTitle;
    if (document.getElementById('panNavSubtitle')) document.getElementById('panNavSubtitle').textContent = p.navSubtitle;
    if (document.getElementById('panBackBtn')) document.getElementById('panBackBtn').textContent = langData.back;
    if (document.getElementById('panOtherApplicants')) document.getElementById('panOtherApplicants').textContent = p.otherApplicants;
    if (document.getElementById('panOcrBtnText')) document.getElementById('panOcrBtnText').textContent = p.ocrBtn;
    if (document.getElementById('panMainTitle')) document.getElementById('panMainTitle').textContent = p.mainTitle;

    if (document.getElementById('panMainSubtitle')) document.getElementById('panMainSubtitle').textContent = p.subtitle;
    if (document.getElementById('panProgressTitle')) document.getElementById('panProgressTitle').textContent = p.progressTitle;
    if (document.getElementById('panProgressSub')) document.getElementById('panProgressSub').textContent = p.progressSubtitle;
    if (document.getElementById('overallProgressText')) document.getElementById('overallProgressText').textContent = p.overallProgress || p.progressTitle;

    // 2. Progress Steps (Circles)
    const panStepMap = {
      1: { main: p.steps.applicant, sub: p.steps.details },
      2: { main: p.steps.address, sub: p.steps.contact },
      3: { main: p.steps.identity, sub: p.steps.aadhaar },
      4: { main: p.steps.income, sub: p.steps.details },
      5: { main: p.steps.finish, sub: p.steps.submit }
    };

    // 2. Progress Steps Texts
    if (document.getElementById('panStep1Text')) document.getElementById('panStep1Text').textContent = p.steps.applicant;
    if (document.getElementById('panStep2Text')) document.getElementById('panStep2Text').textContent = p.steps.address;
    if (document.getElementById('panStep3Text')) document.getElementById('panStep3Text').textContent = p.steps.identity;
    if (document.getElementById('panStep4Text')) document.getElementById('panStep4Text').textContent = p.steps.income;
    if (document.getElementById('panStep5Text')) document.getElementById('panStep5Text').textContent = p.steps.finish;

    document.querySelectorAll(".step-item").forEach(step => {
      const num = step.dataset.step;
      const span = step.querySelector(".step-text");
      if (panStepMap[num] && span) {
        span.textContent = panStepMap[num].main;
      }
    });

    // 3. Step Content Headers
    if (document.getElementById('panStep1Title')) document.getElementById('panStep1Title').textContent = p.sections.applicant;
    if (document.getElementById('panStep1Sub')) document.getElementById('panStep1Sub').textContent = p.sections.applicantSub;
    if (document.getElementById('panStep2Title')) document.getElementById('panStep2Title').textContent = p.sections.address;
    if (document.getElementById('panStep2Sub')) document.getElementById('panStep2Sub').textContent = p.sections.addressSub;
    if (document.getElementById('panStep3Title')) document.getElementById('panStep3Title').textContent = p.sections.contact;
    if (document.getElementById('panStep3Sub')) document.getElementById('panStep3Sub').textContent = p.sections.contactSub;
    if (document.getElementById('panStep4Title')) document.getElementById('panStep4Title').textContent = p.sections.other;
    if (document.getElementById('panStep4Sub')) document.getElementById('panStep4Sub').textContent = p.sections.otherSub;
    if (document.getElementById('panStep5Title')) document.getElementById('panStep5Title').textContent = p.sections.uploads;
    if (document.getElementById('panStep5Sub')) document.getElementById('panStep5Sub').textContent = p.sections.uploadsSub;

    // 4. Fields Labels & Text
    if (p.fields) {
      const updateLabelById = (id, text, withAsterisk = false) => {
        const el = document.getElementById(id);
        if (!el) return false;
        if (withAsterisk) el.innerHTML = `${text} <span class="text-danger-600">*</span>`;
        else el.textContent = text;
        return true;
      };

      if (!updateLabelById('panLabelCategory', p.fields.category)) replaceLabel("Category of Applicant", p.fields.category);
      if (!updateLabelById('panLabelPrintedName', p.fields.printedName, true)) replaceLabel("Name on PAN Card", p.fields.printedName);
      replaceLabel("Edit manually", p.fields.modifyDerived);
      if (document.getElementById('panLabelApplicantName')) {
        const panLabelApplicantName = document.getElementById('panLabelApplicantName');
        panLabelApplicantName.innerHTML = `<i class="fas fa-id-card-clip mr-2 text-primary-500"></i> ${p.fields.applicantName}`;
      }

      if (!updateLabelById('panLabelFatherLastName', p.fields.lastName, true)) replaceLabel("Father's Last Name", p.fields.lastName);
      if (!updateLabelById('panLabelFatherFirstName', p.fields.firstName)) replaceLabel("Father's First Name", p.fields.firstName);
      if (!updateLabelById('panLabelFatherMiddleName', p.fields.middleName)) replaceLabel("Father's Middle Name", p.fields.middleName);

      if (!updateLabelById('panLabelLastName', p.fields.lastName, true)) replaceLabel("Last Name", p.fields.lastName);
      if (!updateLabelById('panLabelFirstName', p.fields.firstName)) replaceLabel("First Name", p.fields.firstName);
      if (!updateLabelById('panLabelMiddleName', p.fields.middleName)) replaceLabel("Middle Name", p.fields.middleName);

      replaceText("Father's Name Details", p.fields.fatherName);

      replaceText("Mother's Name (Optional)", p.fields.motherName);
      if (!updateLabelById('panLabelDOB', p.fields.dob, true)) replaceLabel("Date of Birth", p.fields.dob);
      if (!updateLabelById('panLabelGender', p.fields.gender, true)) replaceLabel("Gender", p.fields.gender);
      replaceLabel("Citizenship", p.fields.citizenship);
      if (!updateLabelById('panLabelCommunicationAddress', p.fields.commAddress)) replaceLabel("Communication Address", p.fields.commAddress);
      replaceText("Proof Documents & Aadhaar", p.fields.proofDocsAadhaar);

      replaceText("Residential Address", p.fields.resAddress);
      replaceText("Office Address (Optional unless selected above)", p.fields.offAddress);

      if (!updateLabelById('panLabelFlat', p.fields.flat, true)) replaceLabel("Flat / Block / Door No.", p.fields.flat);
      if (!updateLabelById('panLabelBuilding', p.fields.building)) replaceLabel("Premises / Building / Village", p.fields.building);
      if (!updateLabelById('panLabelRoad', p.fields.road)) replaceLabel("Road / Street / Lane", p.fields.road);
      if (!updateLabelById('panLabelArea', p.fields.area)) replaceLabel("Area / Locality", p.fields.area);
      if (!updateLabelById('panLabelTown', p.fields.town, true)) replaceLabel("Town / City / District", p.fields.town);
      if (!updateLabelById('panLabelState', p.fields.state, true)) replaceLabel("State", p.fields.state);
      if (!updateLabelById('panLabelPIN', p.fields.pin, true)) replaceLabel("PIN Code", p.fields.pin);

      if (!updateLabelById('panLabelMobile', p.fields.mobile, true)) replaceLabel("Mobile Number", p.fields.mobile);
      if (!updateLabelById('panLabelEmail', p.fields.email, true)) replaceLabel("Email Address", p.fields.email);
      if (document.getElementById('panLabelProofDocsHeader')) document.getElementById('panLabelProofDocsHeader').textContent = p.fields.proofDocsAadhaar;
      if (!updateLabelById('panLabelPoI', p.fields.poi, true)) replaceLabel("Proof of Identity (PoI)", p.fields.poi);
      if (!updateLabelById('panLabelPoINumber', p.fields.idProof, true)) replaceLabel("PoI Number", p.fields.idProof);
      if (!updateLabelById('panLabelPoA', p.fields.poa, true)) replaceLabel("Proof of Address (PoA)", p.fields.poa);
      replaceLabel("Proof of Date of Birth (PoDOB)", p.fields.podob);
      if (!updateLabelById('panLabelAadhaarNumber', p.fields.aadhaar, true)) replaceLabel("Aadhaar Number", p.fields.aadhaar);
      if (!updateLabelById('panLabelAadhaarName', p.fields.aadhaarName, true)) replaceLabel("Name as per Aadhaar", p.fields.aadhaarName);

      if (document.getElementById('panAadhaarConsent')) document.getElementById('panAadhaarConsent').textContent = p.fields.aadhaarConsent;

      if (!updateLabelById('panLabelIncomeSource', p.fields.incomeSource, true)) replaceLabel("Source of Income", p.fields.incomeSource);
      if (document.getElementById('panLabelRepAssessee')) document.getElementById('panLabelRepAssessee').textContent = p.fields.repAssessee;
      if (!updateLabelById('panLabelRepName', p.fields.repName)) replaceLabel("Representative Name", p.fields.repName);
      if (!updateLabelById('panLabelRepAddress', p.fields.repAddress)) replaceLabel("Representative Address", p.fields.repAddress);

      if (!updateLabelById('panLabelUpload_photo', p.fields.photo)) replaceLabel("Photograph", p.fields.photo);
      if (!updateLabelById('panLabelUpload_sign', p.fields.sign)) replaceLabel("Signature", p.fields.sign);
      if (!updateLabelById('panLabelUpload_poi', p.fields.idProof)) replaceLabel("Identity Proof", p.fields.idProof);

      // Select file buttons
      document.querySelectorAll('.pan-select-file-text').forEach(el => {
        el.textContent = p.placeholders.chooseFile || "Select file";
      });

      // Category radio labels (Alpine rendered)
      if (p.options) {
        if (document.getElementById('panCatIndividual')) document.getElementById('panCatIndividual').textContent = p.options.individual;
        if (document.getElementById('panCatHuf')) document.getElementById('panCatHuf').textContent = p.options.huf;
        if (document.getElementById('panCatCompany')) document.getElementById('panCatCompany').textContent = p.options.company;
        if (document.getElementById('panCatFirm')) document.getElementById('panCatFirm').textContent = p.options.firm;
        if (document.getElementById('panCatLlp')) document.getElementById('panCatLlp').textContent = p.options.llp;
        if (document.getElementById('panCatTrust')) document.getElementById('panCatTrust').textContent = p.options.trust;
        if (document.getElementById('panCatAop')) document.getElementById('panCatAop').textContent = p.options.aop;
        if (document.getElementById('panCatBoi')) document.getElementById('panCatBoi').textContent = p.options.boi;
      }

      // Income checkboxes (Alpine rendered)
      if (p.options) {
        if (document.getElementById('panIncSalary')) document.getElementById('panIncSalary').textContent = p.options.salary;
        if (document.getElementById('panIncBusiness')) document.getElementById('panIncBusiness').textContent = p.options.business;
        if (document.getElementById('panIncCapital')) document.getElementById('panIncCapital').textContent = p.options.capitalGains;
        if (document.getElementById('panIncOther')) document.getElementById('panIncOther').textContent = p.options.otherSources;
        if (document.getElementById('panIncNo')) document.getElementById('panIncNo').textContent = p.options.noIncome;
      }

      replaceLabel("Proof of Identity Document", p.fields.idProof);
      replaceLabel("Proof of Address Document", p.fields.addrProof);
      replaceLabel("Proof of DOB Document", p.fields.dobProof);

      if (document.getElementById('panLabelDeclHeader')) document.getElementById('panLabelDeclHeader').textContent = p.fields.declarationHeader;
      if (document.getElementById('panDeclText')) document.getElementById('panDeclText').textContent = p.fields.declaration;

      if (!updateLabelById('panLabelDeclPlace', p.fields.place, true)) replaceLabel("Place", p.fields.place);
      if (!updateLabelById('panLabelDeclDate', p.fields.date, true)) replaceLabel("Date", p.fields.date);

      replaceLabel("Country", p.fields.country);
      replaceText("India", p.fields.india);
    }

    // 5. Placeholders
    if (p.placeholders) {
      const ph = p.placeholders;
      replacePlaceholder("Surname", ph.surname);
      replacePlaceholder("First Name", ph.firstName);
      replacePlaceholder("Middle Name", ph.middleName);
      replacePlaceholder("Enter house details", ph.houseDetails);
      replacePlaceholder("Enter town/city", ph.townCity);
      replacePlaceholder("6 digits", ph.sixDigits);
      replacePlaceholder("10 Digit Mobile", ph.tenDigitMobile);
      replacePlaceholder("12 Digit Aadhaar", ph.aadhaar12);
      replacePlaceholder("Exact match", ph.exactMatch);
      replacePlaceholder("Full Name", ph.repName);
      replacePlaceholder("Address", ph.repAddress);
      replacePlaceholder("email@example.com", ph.emailExample);

      if (document.getElementById('stateSearch')) document.getElementById('stateSearch').placeholder = ph.searchState;
      if (document.getElementById('districtSearch')) document.getElementById('districtSearch').placeholder = ph.searchDistrict;
      if (document.getElementById('subdistrictSearch')) document.getElementById('subdistrictSearch').placeholder = ph.searchSubdistrict;

      replaceText("Select file", ph.chooseFile);
      replaceText("No file chosen", ph.noFile || "No file chosen");

      // Update button text directly if replaceText fails
      if (document.getElementById('panBtnPrev')) document.getElementById('panBtnPrev').textContent = langData.buttons.previous;
      if (document.getElementById('panBtnNext')) document.getElementById('panBtnNext').textContent = langData.buttons.next;
      if (document.getElementById('submitFinalBtn')) document.getElementById('submitFinalBtn').textContent = langData.buttons.submit;

      // Dynamic dropdown buttons
      const s_Btn = document.getElementById('stateBtn');
      if (s_Btn && !s_Btn.dataset.selected) {
        if (!s_Btn.dataset.original) s_Btn.dataset.original = 'Select State';
        s_Btn.textContent = p.placeholders.selectState;
      }
      const d_Btn = document.getElementById('districtBtn');
      if (d_Btn && !d_Btn.dataset.selected) {
        if (!d_Btn.dataset.original) d_Btn.dataset.original = 'Select District';
        d_Btn.textContent = p.placeholders.selectDistrict;
      }
      const sd_Btn = document.getElementById('subdistrictBtn');
      if (sd_Btn && !sd_Btn.dataset.selected) {
        if (!sd_Btn.dataset.original) sd_Btn.dataset.original = 'Select Sub-District';
        sd_Btn.textContent = p.placeholders.selectSubdistrict;
      }

      // Select placeholders
      if (document.getElementById('poi_type')) document.getElementById('poi_type').options[0].textContent = ph.selectPoI;
      if (document.getElementById('poa_type')) document.getElementById('poa_type').options[0].textContent = ph.selectPoA;
      if (document.getElementById('podob_type')) document.getElementById('podob_type').options[0].textContent = ph.selectPoDOB;
      if (document.getElementById('gender')) document.getElementById('gender').options[0].textContent = ph.selectGender || "Select Gender";
      if (document.getElementById('applicant_category')) document.getElementById('applicant_category').options[0].textContent = ph.selectCategory || "Select Category";
    }

    // 6. Options (Radios & Checkboxes)
    if (p.options) {
      if (document.getElementById('panCatIndividual')) document.getElementById('panCatIndividual').textContent = p.options.individual;
      if (document.getElementById('panCatHuf')) document.getElementById('panCatHuf').textContent = p.options.huf;
      if (document.getElementById('panCatCompany')) document.getElementById('panCatCompany').textContent = p.options.company;
      if (document.getElementById('panCatFirm')) document.getElementById('panCatFirm').textContent = p.options.firm;
      if (document.getElementById('panCatLlp')) document.getElementById('panCatLlp').textContent = p.options.llp;
      if (document.getElementById('panCatTrust')) document.getElementById('panCatTrust').textContent = p.options.trust;
      if (document.getElementById('panCatAop')) document.getElementById('panCatAop').textContent = p.options.aop;
      if (document.getElementById('panCatBoi')) document.getElementById('panCatBoi').textContent = p.options.boi;
      if (document.getElementById('panCatJuridical')) document.getElementById('panCatJuridical').textContent = p.options.juridical;
      if (document.getElementById('panCatLocalAuthority')) document.getElementById('panCatLocalAuthority').textContent = p.options.localAuthority;
      if (document.getElementById('panCatGovernment')) document.getElementById('panCatGovernment').textContent = p.options.government;

      if (document.getElementById('panCitizenshipIndian')) document.getElementById('panCitizenshipIndian').textContent = p.options.indian;
      if (document.getElementById('panCommRes')) document.getElementById('panCommRes').textContent = p.options.residential;
      if (document.getElementById('panCommOff')) document.getElementById('panCommOff').textContent = p.options.office;

      if (document.getElementById('panIncSalary')) document.getElementById('panIncSalary').textContent = p.options.salary;
      if (document.getElementById('panIncBusiness')) document.getElementById('panIncBusiness').textContent = p.options.business;
      if (document.getElementById('panIncCapital')) document.getElementById('panIncCapital').textContent = p.options.capitalGains;
      if (document.getElementById('panIncOther')) document.getElementById('panIncOther').textContent = p.options.otherSources;
      if (document.getElementById('panIncNo')) document.getElementById('panIncNo').textContent = p.options.noIncome;

      // Selects
      updateSelectOptions('gender', [p.options.male, p.options.female, p.options.transgender]);

      // Proof types
      if (p.options.poi && Array.isArray(p.options.poi)) updateSelectOptions('poi_type', p.options.poi);
      if (p.options.poa && Array.isArray(p.options.poa)) updateSelectOptions('poa_type', p.options.poa);
      if (p.options.podob && Array.isArray(p.options.podob)) updateSelectOptions('podob_type', p.options.podob);
    }

    // 7. Buttons
    if (p.buttons) {
      if (document.getElementById('panPrevText')) document.getElementById('panPrevText').textContent = p.buttons.previous;
      if (document.getElementById('panNextText')) document.getElementById('panNextText').textContent = p.buttons.next;
      if (document.getElementById('panSubmitText')) document.getElementById('panSubmitText').textContent = p.buttons.submit;
    }

    // 8. Modal
    if (p.modal) {
      if (document.getElementById('panReviewTitle')) document.getElementById('panReviewTitle').textContent = p.modal.title;
      if (document.getElementById('panReviewSub')) document.getElementById('panReviewSub').textContent = p.modal.subtitle;
      if (document.getElementById('panReadAloudBtn')) document.getElementById('panReadAloudBtn').querySelector('span').textContent = p.modal.readAloud;
      if (document.getElementById('panDownloadPdfBtn')) document.getElementById('panDownloadPdfBtn').querySelector('span').textContent = p.modal.downloadPdf;
      if (document.getElementById('panFinalSubmitBtn')) document.getElementById('panFinalSubmitBtn').querySelector('span').textContent = p.modal.confirmSubmit;
    }
  }

  // PM-Kisan Specific Translations
  if (document.getElementById('pmkisanForm') && langData.pmkisanForm) {
    const p = langData.pmkisanForm;

    // 1. Navbar & Header
    if (document.getElementById('pmNavTitle')) document.getElementById('pmNavTitle').textContent = p.navTitle;
    if (document.getElementById('pmNavSubtitle')) document.getElementById('pmNavSubtitle').textContent = p.navSubtitle;
    if (document.getElementById('pmOtherApplicants')) document.getElementById('pmOtherApplicants').textContent = p.otherApplicants || "Other Applicants";
    if (document.getElementById('pmOcrText')) document.getElementById('pmOcrText').textContent = p.ocrBtn;
    if (document.getElementById('pmProgressTitle')) document.getElementById('pmProgressTitle').textContent = p.progressTitle;

    // 2. Progress Steps
    const pmStepMap = {
      1: { main: p.steps.id, sub: p.steps.idSub },
      2: { main: p.steps.personal, sub: p.steps.personalSub },
      3: { main: p.steps.address, sub: p.steps.addressSub },
      4: { main: p.steps.banking, sub: p.steps.bankingSub },
      5: { main: p.steps.land, sub: p.steps.landSub },
      6: { main: p.steps.docs, sub: p.steps.docsSub }
    };

    document.querySelectorAll(".step").forEach(step => {
      const num = step.dataset.step;
      const circle = step.querySelector(".step-circle");
      const span = step.querySelector("span");
      if (pmStepMap[num] && span) {
        span.textContent = pmStepMap[num].main;
      }
    });

    // 3. Sections Headers
    if (document.getElementById('pmStep1Title')) document.getElementById('pmStep1Title').textContent = p.sections.id;
    if (document.getElementById('pmStep1Sub')) document.getElementById('pmStep1Sub').textContent = p.sections.idSub;
    if (document.getElementById('pmStep2Title')) document.getElementById('pmStep2Title').textContent = p.sections.personal;
    if (document.getElementById('pmStep2Sub')) document.getElementById('pmStep2Sub').textContent = p.sections.personalSub;
    if (document.getElementById('pmStep3Title')) document.getElementById('pmStep3Title').textContent = p.sections.address;
    if (document.getElementById('pmStep3Sub')) document.getElementById('pmStep3Sub').textContent = p.sections.addressSub;
    if (document.getElementById('pmStep4Title')) document.getElementById('pmStep4Title').textContent = p.sections.banking;
    if (document.getElementById('pmStep4Sub')) document.getElementById('pmStep4Sub').textContent = p.sections.bankingSub;
    if (document.getElementById('pmStep5Title')) document.getElementById('pmStep5Title').textContent = p.sections.land;
    if (document.getElementById('pmStep5Sub')) document.getElementById('pmStep5Sub').textContent = p.sections.landSub;
    if (document.getElementById('pmStep6Title')) document.getElementById('pmStep6Title').textContent = p.sections.docs;
    if (document.getElementById('pmStep6Sub')) document.getElementById('pmStep6Sub').textContent = p.sections.docsSub;

    // 4. Fields & Labels
    if (p.fields) {
      replaceLabel("Farmer Type", p.fields.farmerType);
      replaceLabel("Aadhaar Number", p.fields.aadhaarNo);
      replaceLabel("OTP Verification", p.fields.otpVerify);
      replaceLabel("Name as per Aadhaar (Read-only)", p.fields.aadhaarName);
      replaceLabel("First Name", p.fields.firstName);
      replaceLabel("Middle Name", p.fields.middleName);
      replaceLabel("Last Name", p.fields.lastName);
      replaceLabel("Gender", p.fields.gender);
      replaceLabel("Category", p.fields.category);
      replaceLabel("Date of Birth", p.fields.dob);
      replaceLabel("State", p.fields.state);
      replaceLabel("District", p.fields.district);
      replaceLabel("Taluka / Sub-District", p.fields.subdistrict);
      replaceLabel("Village", p.fields.village);
      replaceLabel("PIN Code", p.fields.pincode);
      replaceLabel("Mobile Number", p.fields.mobile);
      replaceLabel("Bank Account Number", p.fields.accountNo);
      replaceLabel("Confirm Account Number", p.fields.confirmAccount);
      replaceLabel("IFSC Code", p.fields.ifsc);
      replaceLabel("Bank Name (Auto-fetched)", p.fields.bankName);
      replaceLabel("Ownership Type", p.fields.ownershipType);
      replaceLabel("Total Land Area (Hectares)", p.fields.totalLand);
      if (document.getElementById('pmLandRecordsTitle')) document.getElementById('pmLandRecordsTitle').textContent = p.fields.landRecordsTitle;
      replaceLabel("Land Ownership Proof", p.fields.landOwnershipProof);
      replaceLabel("Bank Passbook Copy", p.fields.bankPassbookProof);
      replaceLabel("Place", p.fields.place);
      replaceLabel("Date", p.fields.date);

      // Survey details (repeater)
      replaceLabel("Survey/Khasra No.", p.fields.landKhasra);
      replaceLabel("Khata No.", p.fields.landKhata);
      replaceLabel("Area (Hec)", p.fields.landAreaPart);
    }

    // 5. Placeholders
    if (p.placeholders) {
      replacePlaceholder("Select Farmer Type", p.placeholders.selectFarmerType);
      replacePlaceholder("12-digit number", p.placeholders.aadhaarNo);
      replacePlaceholder("Enter 6-digit OTP", p.placeholders.otpVerify);
      replacePlaceholder("First Name", p.placeholders.firstName);
      replacePlaceholder("Middle Name", p.placeholders.middleName);
      replacePlaceholder("Last Name", p.placeholders.lastName);
      replacePlaceholder("Select Gender", p.placeholders.selectGender);
      replacePlaceholder("Select Category", p.placeholders.selectCategory);
      replacePlaceholder("Select State", p.placeholders.selectState);
      replacePlaceholder("Select District", p.placeholders.selectDistrict);
      replacePlaceholder("Select Sub-District", p.placeholders.selectSubdistrict);
      replacePlaceholder("Enter Village Name", p.placeholders.village);
      replacePlaceholder("6-digit PIN", p.placeholders.pincode);
      replacePlaceholder("10-digit number", p.placeholders.mobile);
      replacePlaceholder("Account Number", p.placeholders.accountNo);
      replacePlaceholder("Re-enter Account Number", p.placeholders.confirmAccount);
      replacePlaceholder("SBIN0001234", p.placeholders.ifsc);
      replacePlaceholder("Fetching from IFSC...", p.placeholders.bankName);
      replacePlaceholder("Select Ownership", p.placeholders.selectOwnership);
      replacePlaceholder("e.g., 1.5", p.placeholders.totalLand);
      replacePlaceholder("No.", p.placeholders.no);
      replacePlaceholder("Area", p.placeholders.area);
      replacePlaceholder("Enter Place", p.placeholders.place);

      // Dynamic dropdown searches
      if (document.getElementById('stateSearch')) document.getElementById('stateSearch').placeholder = p.placeholders.searchState;
      if (document.getElementById('districtSearch')) document.getElementById('districtSearch').placeholder = p.placeholders.searchDistrict;
      if (document.getElementById('subdistrictSearch')) document.getElementById('subdistrictSearch').placeholder = p.placeholders.searchSubdistrict;

      // Dynamic dropdown buttons
      const sBtn = document.getElementById('stateBtn');
      if (sBtn && !sBtn.dataset.selected) {
        if (!sBtn.dataset.original) sBtn.dataset.original = 'Select State';
        sBtn.textContent = p.placeholders.selectState;
      }
      const dBtn = document.getElementById('districtBtn');
      if (dBtn && !dBtn.dataset.selected) {
        if (!dBtn.dataset.original) dBtn.dataset.original = 'Select District';
        dBtn.textContent = p.placeholders.selectDistrict;
      }
      const sdBtn = document.getElementById('subdistrictBtn');
      if (sdBtn && !sdBtn.dataset.selected) {
        if (!sdBtn.dataset.original) sdBtn.dataset.original = 'Select Sub-District';
        sdBtn.textContent = p.placeholders.selectSubdistrict;
      }

      // Translate Mic Button Tooltips
      document.querySelectorAll('.mic-btn').forEach(btn => {
        btn.title = p.micTitle || "Speak to fill";
      });

      // Auto-fill Declaration Date
      const today = new Date();
      const yyyy = today.getFullYear();
      const mm = String(today.getMonth() + 1).padStart(2, '0');
      const dd = String(today.getDate()).padStart(2, '0');
      const dateStr = `${yyyy}-${mm}-${dd}`;

      const declDateInput = document.getElementById('decl_date');
      if (declDateInput) {
        declDateInput.value = dateStr;
      }

      const currentDateInput = document.getElementById('current_date');
      if (currentDateInput) {
        // If it's a text input (like in PM-Kisan), use a friendly format
        if (currentDateInput.type === 'text') {
          currentDateInput.value = `${dd}/${mm}/${yyyy}`;
        } else {
          currentDateInput.value = dateStr;
        }
      }

    }

    // 6. Buttons
    if (p.buttons) {
      const sendOtpBtn = document.getElementById('sendOtpBtn');
      if (sendOtpBtn) {
        if (sendOtpBtn.textContent.trim() === 'Send OTP') sendOtpBtn.textContent = p.buttons.sendOtp;
        else if (sendOtpBtn.textContent.trim() === 'Resend OTP') sendOtpBtn.textContent = p.buttons.resendOtp;
      }
      if (document.getElementById('addLandBtn')) document.getElementById('addLandBtn').textContent = (p.buttons.addRecord.startsWith('+') ? '' : '+ ') + p.buttons.addRecord;

      const prevBtn = document.getElementById('prevBtn');
      if (prevBtn) prevBtn.querySelector('span').textContent = p.buttons.previous;

      const nextBtn = document.getElementById('nextBtn');
      if (nextBtn) nextBtn.querySelector('span').textContent = p.buttons.next;

      if (document.getElementById('submitFinalBtn')) document.getElementById('submitFinalBtn').textContent = p.buttons.submit;

      // "Choose File" buttons (custom styled)
      document.querySelectorAll('button[onclick*="click()"]').forEach(btn => {
        if (btn.textContent.trim() === 'Choose File') btn.textContent = p.buttons.chooseFile;
      });
    }

    // 7. Messages & Declaration
    if (p.messages) {
      if (document.getElementById('pmAadhaarConsent')) document.getElementById('pmAadhaarConsent').textContent = p.messages.aadhaarConsent;
      if (document.getElementById('pmSelfDeclTitle')) document.getElementById('pmSelfDeclTitle').textContent = p.messages.selfDeclarationTitle;
      if (document.getElementById('pmSelfDeclText')) document.getElementById('pmSelfDeclText').textContent = p.messages.selfDeclarationText;

      replaceText("PDF, JPG or PNG (Max 5MB)", p.messages.pdfMax5MB);
      replaceText("Clear scan of first page", p.messages.passbookScanDesc);
    }

    // 8. Options
    if (p.options) {
      updateSelectOptions('farmer_type', p.options.farmerTypes);
      updateSelectOptions('gender', p.options.genders);
      updateSelectOptions('category', p.options.categories);
      updateSelectOptions('ownership_type', p.options.ownershipTypes);
    }

    // 9. Modal
    if (p.modal) {
      if (document.getElementById('pmReviewTitle')) document.getElementById('pmReviewTitle').textContent = p.modal.title;
      if (document.getElementById('pmReviewSub')) document.getElementById('pmReviewSub').textContent = p.modal.subtitle;

      const readAloudBtn = document.querySelector('button[onclick="readFormAloud()"]');
      if (readAloudBtn) readAloudBtn.querySelector('span').textContent = p.modal.readAloud;

      const downloadBtn = document.querySelector('button[onclick="downloadPDF()"]');
      if (downloadBtn) downloadBtn.querySelector('span').textContent = p.modal.downloadPdf;

      if (document.getElementById('pmConfirmBtn')) document.getElementById('pmConfirmBtn').textContent = p.modal.confirmSubmit;
    }
  }

  // --- Udyam Form Specific Translations ---
  if (document.getElementById('udyamForm') && langData.udyamForm) {
    const u = langData.udyamForm;

    // 1. Header & Navbar
    if (document.getElementById('udyamNavTitle')) document.getElementById('udyamNavTitle').textContent = u.navTitle;
    if (document.getElementById('udyamBackBtn')) document.getElementById('udyamBackBtn').textContent = u.backBtn;
    if (document.getElementById('udyamOcrBtn')) document.getElementById('udyamOcrBtn').textContent = u.ocrBtn;

    const uMainTitle = document.getElementById('udyamMainTitle');
    if (uMainTitle && u.mainTitle) {
      const parts = u.mainTitle.split(' ');
      const first = parts[0];
      const rest = parts.slice(1).join(' ');
      uMainTitle.innerHTML = `<span class="text-primary-600">${first}</span> ${rest}`;
    }
    if (document.getElementById('udyamSubtitle')) document.getElementById('udyamSubtitle').textContent = u.subtitle;
    if (document.getElementById('udyamProgressTitle')) document.getElementById('udyamProgressTitle').textContent = u.progressTitle;
    if (document.getElementById('udyamProgressSub')) document.getElementById('udyamProgressSub').textContent = u.progressSubtitle;

    // 2. Progress Steps
    const uStepMap = {
      1: u.steps.verification,
      2: u.steps.enterprise,
      3: u.steps.location,
      4: u.steps.business,
      5: u.steps.activity,
      6: u.steps.finish
    };

    document.querySelectorAll(".step").forEach(step => {
      const num = step.dataset.step;
      const span = step.querySelector("span");
      if (uStepMap[num] && span) {
        span.textContent = uStepMap[num];
      }
    });

    // 3. Sections Headers
    if (document.getElementById('udyamStep1Title')) document.getElementById('udyamStep1Title').textContent = u.sections.verification;
    if (document.getElementById('udyamStep1Sub')) document.getElementById('udyamStep1Sub').textContent = u.sections.verificationSub;
    if (document.getElementById('udyamStep2Title')) document.getElementById('udyamStep2Title').textContent = u.sections.enterprise;
    if (document.getElementById('udyamStep2Sub')) document.getElementById('udyamStep2Sub').textContent = u.sections.enterpriseSub;
    if (document.getElementById('udyamStep3Title')) document.getElementById('udyamStep3Title').textContent = u.sections.address;
    if (document.getElementById('udyamStep3Sub')) document.getElementById('udyamStep3Sub').textContent = u.sections.addressSub;
    if (document.getElementById('udyamStep4Title')) document.getElementById('udyamStep4Title').textContent = u.sections.business;
    if (document.getElementById('udyamStep4Sub')) document.getElementById('udyamStep4Sub').textContent = u.sections.businessSub;
    if (document.getElementById('udyamStep5Title')) document.getElementById('udyamStep5Title').textContent = u.sections.activity;
    if (document.getElementById('udyamStep5Sub')) document.getElementById('udyamStep5Sub').textContent = u.sections.activitySub;
    if (document.getElementById('udyamStep6Title')) document.getElementById('udyamStep6Title').textContent = u.sections.finish;
    if (document.getElementById('udyamStep6Sub')) document.getElementById('udyamStep6Sub').textContent = u.sections.finishSub;

    // 4. Fields & labels
    if (u.fields) {
      replaceLabel("Aadhaar Number", u.fields.aadhaar);
      replaceLabel("Name of Entrepreneur", u.fields.entrepreneurName);
      replaceLabel("Aadhaar OTP", u.fields.otp);
      if (document.getElementById('sendOtpBtn')) document.getElementById('sendOtpBtn').textContent = u.fields.sendOtp;
      replaceLabel("PAN Number", u.fields.pan);
      replaceLabel("Type of Organization", u.fields.orgType);
      replaceLabel("Name of Enterprise", u.fields.enterpriseName);
      replaceLabel("Social Category", u.fields.socialCategory);
      replaceLabel("Gender", u.fields.gender);
      replaceLabel("Specially Abled", u.fields.speciallyAbled);
      replaceLabel("Flat / Door / Block No.", u.fields.flat);
      replaceLabel("Building / Premises Name", u.fields.building);
      replaceLabel("Street / Area / Locality", u.fields.road);
      replaceLabel("Village / Town / City", u.fields.town);
      replaceLabel("State", u.fields.state);
      replaceLabel("District", u.fields.district);
      replaceLabel("Taluka / Sub-District", u.fields.subdistrict);
      replaceLabel("PIN Code", u.fields.pin);
      replaceLabel("Mobile Number", u.fields.mobile);
      replaceLabel("Email ID", u.fields.email);
      replaceLabel("Date of Commencement of Business", u.fields.commencementDate);
      replaceLabel("Previous Registration Details", u.fields.prevReg);
      replaceText("Bank Details", u.fields.bankHeader);
      replaceLabel("Bank Name", u.fields.bankName);
      replaceLabel("IFSC Code", u.fields.ifsc);
      replaceLabel("Account Number", u.fields.accountNo);
      replaceLabel("Main Business Activity", u.fields.mainActivity);
      replaceText("Primary NIC Code", u.fields.nicHeader);
      replaceLabel("NIC 2-digit Code", u.fields.nic2);
      replaceLabel("NIC 4-digit Code", u.fields.nic4);
      replaceLabel("NIC 5-digit Code", u.fields.nic5);
      replaceLabel("Additional NIC Activities", u.fields.additionalNic);
      replaceText("Employment Details", u.fields.empHeader);
      replaceLabel("Male", u.fields.male);
      replaceLabel("Female", u.fields.female);
      replaceLabel("Others", u.fields.others);
      replaceLabel("Total Employment (Auto)", u.fields.totalEmp);
      replaceText("Financial Details", u.fields.finHeader);
      replaceLabel("Investment in P&M", u.fields.investment);
      replaceLabel("Annual Turnover", u.fields.turnover);
      replaceLabel("GSTIN (if registered)", u.fields.gstin);

      if (document.getElementById('udyamDeclText')) {
        const decl = u.fields.declaration;
        document.getElementById('udyamDeclText').innerHTML = `${decl} <span class="text-danger-600 font-bold">*</span>`;
      }
    }

    // 5. Placeholders
    if (u.placeholders) {
      replacePlaceholder("12-digit Aadhaar", u.placeholders.aadhaar);
      replacePlaceholder("Name as per Aadhaar", u.placeholders.entrepreneurName);
      replacePlaceholder("Enter OTP", u.placeholders.otp);
      replacePlaceholder("ABCDE1234F", u.placeholders.pan);
      replacePlaceholder("Select Organization Type", u.placeholders.orgType);
      replacePlaceholder("Business / Firm Name", u.placeholders.enterpriseName);
      replacePlaceholder("Select Category", u.placeholders.socialCategory);
      replacePlaceholder("Select Gender", u.placeholders.gender);
      replacePlaceholder("Select Option", u.placeholders.speciallyAbled);
      replacePlaceholder("Select State", u.placeholders.state);
      replacePlaceholder("Select District", u.placeholders.district);
      replacePlaceholder("Select Sub-District", u.placeholders.subdistrict);
      replacePlaceholder("Search state...", u.placeholders.searchState);
      replacePlaceholder("Search district...", u.placeholders.searchDistrict);
      replacePlaceholder("Search taluka...", u.placeholders.searchSubdistrict);
      replacePlaceholder("400001", u.placeholders.pin);
      replacePlaceholder("10-digit number", u.placeholders.mobile);
      replacePlaceholder("manager@company.com", u.placeholders.email);
      replacePlaceholder("EM-II / UAM No", u.placeholders.prevReg);
      replacePlaceholder("Name of Bank", u.placeholders.bankName);
      replacePlaceholder("SBIN0001234", u.placeholders.ifsc);
      replacePlaceholder("Enter Account Number", u.placeholders.accountNo);
      replacePlaceholder("Select Activity", u.placeholders.mainActivity);
      replacePlaceholder("Multiple activities can be added...", u.placeholders.additionalNic);
      replacePlaceholder("Ex: 500000", u.placeholders.investment);
      replacePlaceholder("Ex: 1500000", u.placeholders.turnover);

      const uSBtn = document.getElementById('stateBtn');
      if (uSBtn && !uSBtn.dataset.selected) {
        if (!uSBtn.dataset.original) uSBtn.dataset.original = 'Select State';
        uSBtn.textContent = u.placeholders.state;
      }
      const uDBtn = document.getElementById('districtBtn');
      if (uDBtn && !uDBtn.dataset.selected) {
        if (!uDBtn.dataset.original) uDBtn.dataset.original = 'Select District';
        uDBtn.textContent = u.placeholders.district;
      }
      const uSdBtn = document.getElementById('subdistrictBtn');
      if (uSdBtn && !uSdBtn.dataset.selected) {
        if (!uSdBtn.dataset.original) uSdBtn.dataset.original = 'Select Sub-District';
        uSdBtn.textContent = u.placeholders.subdistrict;
      }
    }

    // 6. Options
    if (u.options) {
      updateSelectOptions('org_type', [
        u.options.proprietorship, u.options.partnership, u.options.huf,
        u.options.llp, u.options.pvtLtd, u.options.pubLtd,
        u.options.coop, u.options.trust, u.options.society
      ]);
      updateSelectOptions('social_category', [
        u.options.general, u.options.sc, u.options.st, u.options.obc
      ]);
      updateSelectOptions('gender', [
        u.options.male, u.options.female, u.options.transgender
      ]);
      updateSelectOptions('specially_abled', [
        u.options.yes, u.options.no
      ]);
      updateSelectOptions('main_activity', [
        u.options.manufacturing, u.options.services
      ]);
    }

    // 7. Buttons
    if (u.buttons) {
      // Fix: HTML uses prevBtn/nextBtn with inner <span>, not udyamPrevText/udyamNextText
      const uPrevBtn = document.getElementById('prevBtn');
      if (uPrevBtn) { const s = uPrevBtn.querySelector('span'); if (s) s.textContent = u.buttons.previous; }
      const uNextBtn = document.getElementById('nextBtn');
      if (uNextBtn) { const s = uNextBtn.querySelector('span'); if (s) s.textContent = u.buttons.next; }
      if (document.getElementById('udyamPrevText')) document.getElementById('udyamPrevText').textContent = u.buttons.previous;
      if (document.getElementById('udyamNextText')) document.getElementById('udyamNextText').textContent = u.buttons.next;
      if (document.getElementById('udyamSubmitText')) document.getElementById('udyamSubmitText').textContent = u.buttons.submit;
    }

    // 8. Modal
    if (u.modal) {
      if (document.getElementById('udyamReviewTitle')) document.getElementById('udyamReviewTitle').textContent = u.modal.title;
      if (document.getElementById('udyamReviewSub')) document.getElementById('udyamReviewSub').textContent = u.modal.subtitle;
      if (document.getElementById('udyamReadAloudBtn')) document.getElementById('udyamReadAloudBtn').querySelector('span').textContent = u.modal.readAloud;
      if (document.getElementById('udyamDownloadPdfBtn')) document.getElementById('udyamDownloadPdfBtn').querySelector('span').textContent = u.modal.pdf;
      if (document.getElementById('udyamFinalSubmitBtn')) document.getElementById('udyamFinalSubmitBtn').querySelector('span').textContent = u.modal.confirm;
    }

    // 9. Extra Buttons & Nav
    if (document.getElementById('udyamOtherApplicants'))
      document.getElementById('udyamOtherApplicants').textContent = u.otherApplicants || "Other Applicants";
    if (document.getElementById('udyamOcrBtn'))
      document.getElementById('udyamOcrBtn').textContent = u.ocrBtn || "OCR Scan";
    if (document.getElementById('udyamOcrText'))
      document.getElementById('udyamOcrText').textContent = u.ocrBtn || "OCR Scan";

    // 10. Navbar Subtitle, Registration Status & Complete App
    if (document.getElementById('udyamNavSubtitle') && u.navSubtitle)
      document.getElementById('udyamNavSubtitle').textContent = u.navSubtitle;
    if (document.getElementById('udyamRegStatus') && u.regStatus)
      document.getElementById('udyamRegStatus').textContent = u.regStatus;
    if (document.getElementById('udyamCompleteApp') && u.completeApp)
      document.getElementById('udyamCompleteApp').textContent = u.completeApp;

    // 11. Stepper label spans (by explicit ID)
    if (u.steps) {
      if (document.getElementById('udyamStep1Stepper')) document.getElementById('udyamStep1Stepper').textContent = u.steps.verification;
      if (document.getElementById('udyamStep2Stepper')) document.getElementById('udyamStep2Stepper').textContent = u.steps.enterprise;
      if (document.getElementById('udyamStep3Stepper')) document.getElementById('udyamStep3Stepper').textContent = u.steps.location;
      if (document.getElementById('udyamStep4Stepper')) document.getElementById('udyamStep4Stepper').textContent = u.steps.business;
      if (document.getElementById('udyamStep5Stepper')) document.getElementById('udyamStep5Stepper').textContent = u.steps.activity;
      if (document.getElementById('udyamStep6Stepper')) document.getElementById('udyamStep6Stepper').textContent = u.steps.finish;
    }

    // 12. Section sub-headers (h4 elements not covered by replaceLabel)
    if (u.fields) {
      replaceText("Persons Employed", u.fields.personsEmployed || u.fields.empHeader);
      replaceText("Investment & Turnover", u.fields.investmentTurnover || u.fields.finHeader);
      replaceText("Payment Fee Info", u.fields.paymentFeeInfo || "Payment Fee Info");
      replaceText("Registration Category", u.fields.registrationCategory || "Registration Category");
      replaceText("Total Fee Amount", u.fields.totalFeeAmount || "Total Fee Amount");
      replaceText("(Free)", u.fields.free || "(Free)");
      // Total Employment display label inside the blue box
      const empTotalLabel = document.querySelector('.bg-primary-50 .text-primary-700');
      if (empTotalLabel && u.fields.totalEmpLabel) empTotalLabel.textContent = u.fields.totalEmpLabel;
      else if (empTotalLabel && u.fields.empHeader) {
        // fallback: replace "Total Employment" text
        replaceText("Total Employment", u.fields.totalEmpLabel || "Total Employment");
      }
    }

    // 13. Modal action buttons text
    if (document.getElementById('udyamReadAloudBtn')) {
      const span = document.getElementById('udyamReadAloudBtn').querySelector('span');
      if (span && u.modal && u.modal.readAloud) span.textContent = u.modal.readAloud;
    }
    if (document.getElementById('udyamDownloadPdfBtn')) {
      const span = document.getElementById('udyamDownloadPdfBtn').querySelector('span');
      if (span && u.modal && u.modal.pdf) span.textContent = u.modal.pdf;
    }
  }

  // 6. Form labels
  replaceLabel("Full Name", langData.fields.fullName);
  replaceLabel("Father's Name", langData.fields.fatherName);
  replaceLabel("Mother's Name", langData.fields.motherName);
  replaceLabel("Gender", langData.fields.gender);
  replaceLabel("Date of Birth", langData.fields.dob);
  replaceLabel("Mobile Number", langData.fields.mobile);
  replaceLabel("Email ID", langData.fields.email);
  replaceLabel("Aadhaar Number", langData.fields.aadhaar);
  replaceLabel("PAN Number (if any)", langData.fields.pan);
  replaceLabel("Category (EBC / Others)", langData.fields.category);
  replaceLabel("Annual Family Income (INR)", langData.fields.annualIncome);
  replaceLabel("Income Certificate (upload)", langData.fields.incomeCertificate);
  replaceLabel("Permanent Address Line 1", langData.fields.permAddress1);
  replaceLabel("Permanent Address Line 2", langData.fields.permAddress2);
  replaceLabel("State", langData.fields.state);
  replaceLabel("District", langData.fields.district);
  replaceLabel("Taluka / Sub-District", langData.fields.subdistrict);
  replaceLabel("Village / City", langData.fields.city);
  replaceLabel("Pincode", langData.fields.pincode);
  replaceLabel("Guardian Occupation", langData.fields.guardianOccupation);
  replaceLabel("Family Type", langData.fields.familyType);
  replaceLabel("Physically Disabled?", langData.fields.physicallyDisabled);
  replaceLabel("Disability Certificate (if any)", langData.fields.disabilityCertificate);
  replaceLabel("Are you a Hosteller currently?", langData.fields.currentHosteller);
  replaceLabel("Any govt scholarship received earlier?", langData.fields.prevScholarship);
  replaceLabel("Upload previous scholarship certificate (if any)", langData.fields.prevScholarshipCert);
  replaceLabel("Institute / College Name", langData.fields.collegeName);
  replaceLabel("College Code (if any)", langData.fields.collegeCode);
  replaceLabel("Course Name", langData.fields.courseName);
  replaceLabel("Course Type", langData.fields.courseType);
  replaceLabel("Year of Study", langData.fields.yearStudy);
  replaceLabel("Admission Mode (CAP / Management / Others)", langData.fields.admissionMode);
  replaceLabel("Fee Paid Amount (INR)", langData.fields.feePaid);
  replaceLabel("Upload Fee Receipt", langData.fields.feeReceipt);
  replaceLabel("Last Exam Passed", langData.fields.lastExam);
  replaceLabel("Board / University", langData.fields.boardUniversity);
  replaceLabel("Year of Passing", langData.fields.passingYear);
  replaceLabel("Marks / Percentage / CGPA", langData.fields.marks);
  replaceLabel("Upload Marksheet / Certificate", langData.fields.marksheet);
  replaceLabel("Require Hostel?", langData.fields.needHostel);
  replaceLabel("Hostel Name (if applicable)", langData.fields.hostelName);
  replaceLabel("Hostel Fee Paid (INR)", langData.fields.hostelFee);
  replaceLabel("Bank Account Holder Name", langData.fields.bankHolder);
  replaceLabel("Bank Name", langData.fields.bankName);
  replaceLabel("Branch", langData.fields.bankBranch);
  replaceLabel("IFSC Code", langData.fields.ifsc);
  replaceLabel("Account Number", langData.fields.accountNo);
  replaceLabel("Upload Passbook / Cancelled Cheque", langData.fields.passbook);

  // 7. Descriptions & Help Text
  if (langData.messages) {
    const setMsg = (id, key) => { if (document.getElementById(id)) document.getElementById(id).textContent = langData.messages[key]; };
    setMsg('voiceHelpTitle', 'voiceHelpTitle');
    setMsg('voiceHelpDesc', 'voiceHelpDesc');
    setMsg('fullNameDesc', 'fullNameDesc');
    setMsg('mobileDesc', 'mobileDesc');
    setMsg('disabilityDesc', 'disabilityDesc');
    setMsg('receiptDesc', 'uploadReceipt');
    setMsg('marksheetDesc', 'uploadMarksheet');
    setMsg('uploadMax5MB_1', 'uploadMax5MB');
  }

  // 8. Placeholders
  replacePlaceholder("As per Aadhar / school records", langData.placeholders.fullName);
  replacePlaceholder("Father's full name", langData.placeholders.fatherName);
  replacePlaceholder("Mother's full name", langData.placeholders.motherName);
  replacePlaceholder("Select Gender", langData.placeholders.selectGender);
  replacePlaceholder("10 digits", langData.placeholders.mobile);
  replacePlaceholder("example@domain.com", langData.placeholders.email);
  replacePlaceholder("123412341234", langData.placeholders.aadhaar);
  replacePlaceholder("ABCDE1234F", langData.placeholders.pan);
  replacePlaceholder("Select Category", langData.placeholders.selectCategory);
  replacePlaceholder("e.g., 250000", langData.placeholders.annualIncome);
  replacePlaceholder("Select State", langData.placeholders.selectState);
  replacePlaceholder("Select District", langData.placeholders.selectDistrict);
  replacePlaceholder("Select Sub-District", langData.placeholders.selectSubdistrict);
  replacePlaceholder("Select", langData.placeholders.select);
  replacePlaceholder("Upload PDF, JPG or PNG file (Max 5MB)", langData.placeholders.uploadMax5MB);
  replacePlaceholder("Upload clear scan", langData.placeholders.uploadClearScan);
  replacePlaceholder("Search state...", langData.placeholders.searchState);
  replacePlaceholder("Search district...", langData.placeholders.searchDistrict);
  replacePlaceholder("Search taluka...", langData.placeholders.searchSubdistrict);
  replacePlaceholder("Select State", langData.placeholders.selectState);

  // 9. Custom Dropdown Buttons (EBC)
  if (document.getElementById('stateBtn')) {
    const sBtn = document.getElementById('stateBtn');
    if (!sBtn.dataset.selected) {
      sBtn.textContent = langData.placeholders.selectState || sBtn.dataset.original;
    }
  }
  if (document.getElementById('districtBtn')) {
    const dBtn = document.getElementById('districtBtn');
    if (!dBtn.dataset.selected) {
      dBtn.textContent = langData.placeholders.selectDistrict || dBtn.dataset.original;
    }
  }
  replaceLabel("Exam City Choice", langData.labels.examCityChoice);
  updateSelectOptions('exam_city', langData.options.examCities);
  if (document.getElementById('subdistrictBtn')) {
    const sdBtn = document.getElementById('subdistrictBtn');
    if (!sdBtn.dataset.selected) {
      sdBtn.textContent = langData.placeholders.selectSubdistrict || sdBtn.dataset.original;
    }
  }
  if (document.getElementById('collegeStateBtn')) {
    const csBtn = document.getElementById('collegeStateBtn');
    if (!csBtn.dataset.selected) {
      csBtn.textContent = langData.placeholders.selectState || "Select State";
    }
  }

  // 8. Option values in select dropdowns
  updateSelectOptions('gender', langData.options.gender);
  updateSelectOptions('category', langData.options.category);
  updateSelectOptions('family_type', langData.options.familyType);
  updateSelectOptions('phys_disabled', langData.options.yesNo);
  updateSelectOptions('is_hosteller_current', langData.options.yesNoReverse);
  updateSelectOptions('prev_scholarship', langData.options.yesNo);
  updateSelectOptions('course_type', langData.options.courseType);
  updateSelectOptions('year_study', langData.options.yearStudy);
  updateSelectOptions('need_hostel', langData.options.hostelRequirement);

  // 10. Buttons
  replaceText("Previous", langData.buttons.previous);
  replaceText("Next", langData.buttons.next);
  replaceText("Submit Application", langData.buttons.submit);

  // 11. Review Modal (EBC)
  if (langData.modal) {
    if (document.getElementById('reviewTitle')) document.getElementById('reviewTitle').textContent = langData.modal.title;
    if (document.getElementById('reviewSubtitle')) document.getElementById('reviewSubtitle').textContent = langData.modal.subtitle;
    if (document.getElementById('ebcReadAloudBtn')) {
      const btnLabel = document.getElementById('ebcReadAloudBtn').querySelector('span');
      if (btnLabel) btnLabel.textContent = langData.modal.readAloud;
    }
    if (document.getElementById('ebcDownloadPdfBtn')) {
      const btnLabel = document.getElementById('ebcDownloadPdfBtn').querySelector('span');
      if (btnLabel) btnLabel.textContent = langData.modal.pdf;
    }
    if (document.getElementById('ebcFinalSubmitBtn')) {
      const btnLabel = document.getElementById('ebcFinalSubmitBtn').querySelector('span');
      if (btnLabel) btnLabel.textContent = langData.modal.confirm;
    }
  }

  if (langData.buttons && langData.buttons.chooseFile) {
    updateFileInputButtons(langData.buttons.chooseFile, langData.buttons.noFileChosen);
  }

  // Translate all stop buttons across the application
  document.querySelectorAll('.stop-text').forEach(el => {
    const stopTextMap = { 'en': 'Stop', 'hi': 'रोकें', 'mr': 'थांबवा' };
    el.textContent = stopTextMap[window.currentLang] || 'Stop';
  });

  translateDropdownPlaceholders();

  applyDashboardTranslations();
  applyAuthTranslations();
}

/* Helper functions */
function replaceLabel(oldText, newText) {
  if (!newText) return;
  const escapedText = oldText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escapedText.replace(/\s+/g, '\\s+'), 'gi');

  document.querySelectorAll('label').forEach(l => {
    const cleanContent = l.textContent.replace(/\s+/g, ' ').trim();
    if (cleanContent.toLowerCase().includes(oldText.toLowerCase())) {
      // Traverse nodes to replace text content while preserving structure
      const walk = document.createTreeWalker(l, NodeFilter.SHOW_TEXT, null, false);
      let node;
      while (node = walk.nextNode()) {
        node.textContent = node.textContent.replace(regex, newText);
      }

      // Secondary check for cases where text might be split
      if (l.textContent.replace(/\s+/g, ' ').trim().toLowerCase().includes(oldText.toLowerCase())) {
        l.innerHTML = l.innerHTML.replace(regex, newText);
      }
    }
  });
}

function replaceText(oldText, newText) {
  if (!newText) return;
  const escapedText = oldText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(escapedText.replace(/\s+/g, '\\s+'), 'g');

  document.querySelectorAll('*').forEach(el => {
    if (el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') return;

    // Use TreeWalker for robust text node replacement
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false);
    let node;
    const nodesToReplace = [];
    while (node = walk.nextNode()) {
      if (node.parentElement === el) { // Only direct children to avoid multi-replacement
        nodesToReplace.push(node);
      }
    }

    nodesToReplace.forEach(node => {
      const cleanNodeContent = node.textContent.replace(/\s+/g, ' ').trim();
      if (cleanNodeContent === oldText) {
        node.textContent = newText;
      } else if (cleanNodeContent.includes(oldText)) {
        node.textContent = node.textContent.replace(regex, newText);
      }
    });
  });
}

function replacePlaceholder(oldText, newText) {
  if (!newText) return;
  document.querySelectorAll('input, textarea, select').forEach(el => {
    if (el.placeholder === oldText) {
      el.placeholder = newText;
    }
    // Also check first option for selects if it matches the placeholder text
    if (el.tagName === 'SELECT' && el.options.length > 0 && el.options[0].text === oldText) {
      el.options[0].text = newText;
    }
  });
}

function updateSelectOptions(selectId, optionsArray) {
  const select = document.getElementById(selectId);
  if (!select || !optionsArray || optionsArray.length === 0) return;

  // Smart mapping based on length
  // If array matches total options, map 1-to-1
  // If array is 1 shorter and select has a placeholder (empty value), skip first option
  const hasPlaceholder = select.options.length > 0 && select.options[0].value === "";
  let startIndex = 0;

  if (hasPlaceholder && optionsArray.length === select.options.length - 1) {
    startIndex = 1;
  }

  for (let i = 0; i < optionsArray.length; i++) {
    const targetIndex = i + startIndex;
    if (targetIndex < select.options.length) {
      const opt = select.options[targetIndex];
      // Preserve original English value for logic (NLP/Voice) if not already set
      if (!opt.getAttribute('value')) {
        opt.value = opt.textContent.trim();
      }
      opt.textContent = optionsArray[i];
    }
  }
}

/* New: Translate the first option (placeholder) of all selects */
function translateDropdownPlaceholders() {
  if (!langData.placeholders) return;

  document.querySelectorAll('select').forEach(select => {
    const firstOpt = select.options[0];
    if (firstOpt && (firstOpt.value === "" || firstOpt.textContent.trim().startsWith("Select") || firstOpt.dataset.original)) {
      const originalText = firstOpt.dataset.original || firstOpt.textContent.trim();
      if (!firstOpt.dataset.original) {
        firstOpt.dataset.original = originalText;
      }

      // Try constructing a key from the original text
      // e.g., "Select Gender" -> "selectGender"
      // "Select" -> "select"
      const cleanText = originalText.replace(/\s+/g, '');
      const key = cleanText.charAt(0).toLowerCase() + cleanText.slice(1);

      let translation = langData.placeholders[key];

      if (!translation) {
        // Try fallback mapping
        const fallbackMap = {
          "Select": langData.placeholders.select,
          "Select State": langData.placeholders.selectState,
          "Select District": langData.placeholders.selectDistrict,
          "Select Sub-District": langData.placeholders.selectSubdistrict,
          "Select Gender": langData.placeholders.selectGender,
          "Select Category": langData.placeholders.selectCategory
        };
        translation = fallbackMap[originalText] || langData.placeholders.select;
      }

      if (translation) {
        firstOpt.textContent = translation;
      }
    }
  });
}

/* New: Update file input button text using a style tag */
function updateFileInputButtons(btnText, noFileText) {
  let styleEl = document.getElementById('file-input-translation-style');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'file-input-translation-style';
    document.head.appendChild(styleEl);
  }

  // The 'No file chosen' text is harder to replace via pure CSS across all browsers
  // but we can use color:transparent and then a ::after pseudo-element if we target the input correctly.
  noFileText = noFileText || "No file chosen";

  styleEl.innerHTML = `
    /* Translate the button */
    input[type="file"]::file-selector-button {
      content: "${btnText}" !important;
    }
    input[type="file"]::-webkit-file-upload-button {
      content: "${btnText}" !important;
    }
    
    /* Hack to 'translate' the 'No file chosen' text */
    /* We make the input text transparent and show a pseudo-element instead when no file is selected */
    input[type="file"] {
      color: transparent !important;
      position: relative;
    }
    
    input[type="file"]::after {
      content: "${noFileText}";
      color: #6b7280; /* text-gray-500 */
      position: absolute;
      left: 140px; /* Adjust based on button width */
      top: 50%;
      transform: translateY(-50%);
      pointer-events: none;
      font-size: 0.875rem;
    }
    
    /* Hide the pseudo-element when a file is actually selected (shows the filename) */
    /* Unfortunately, pure CSS cannot easily detect if an input has a file. */
    /* We will use a small JS helper to add a class. */
  `;

  // JS helper to handle 'No file chosen' visibility
  document.querySelectorAll('input[type="file"]').forEach(input => {
    const updateVisibility = () => {
      if (input.files.length > 0) {
        input.style.color = 'inherit'; // Show the actual filename
        input.classList.add('has-file');
      } else {
        input.style.color = 'transparent';
        input.classList.remove('has-file');
      }
    };

    input.removeEventListener('change', updateVisibility);
    input.addEventListener('change', updateVisibility);
    updateVisibility(); // Initial check
  });

  // Add CSS for .has-file to hide the after content
  styleEl.innerHTML += `
    input[type="file"].has-file::after {
      content: "" !important;
    }
  `;
}

/* Dropdown listener */
const langSelectEl = document.getElementById("languageSelect");
if (langSelectEl) {
  langSelectEl.addEventListener("change", e => {
    loadLanguage(e.target.value);
  });
}

/* Initialize on page load handled globally at end of file */

/* Update voice buttons to use current language */
function updateVoiceButtons() {
  const micButtons = document.querySelectorAll('.mic-btn');
  micButtons.forEach(btn => {
    btn.removeEventListener('click', handleMicClick);
    btn.addEventListener('click', handleMicClick);
  });
}

function handleMicClick(e) {
  const btn = e.currentTarget;
  const targetId = btn.dataset.target;
  const input = document.getElementById(targetId);
  if (!input) return;

  const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
  recognition.lang = window.VOICE_LANGUAGE || "en-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  btn.classList.add("recording");

  recognition.onresult = function (event) {
    let text = event.results[0][0].transcript.trim();

    // Special handling for different input types


    if (input.type === "number") {
      text = text.replace(/\D/g, "");
    }

    if (input.tagName === "SELECT") {
      const normalizedText = text.toLowerCase();
      const options = Array.from(input.options);
      const option = options.find(
        o => o.text.toLowerCase() === normalizedText
      );
      if (option) {
        input.value = option.value;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      }
    } else {
      input.value = text;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }

    // Trigger validation after voice input
    if (window.validateField) {
      window.validateField(input);
    }
  };

  recognition.onerror = function (err) {
    console.error("Voice error:", err);
  };

  recognition.onend = function () {
    btn.classList.remove("recording");
  };
}

// Automatically load language from localStorage on page load for all pages
function initLanguage() {
  if (window.langInitialized) return;
  window.langInitialized = true;
  
  setTimeout(() => {
    const savedLang = localStorage.getItem('lang') || 'en';
    const select = document.getElementById('languageSelect');
    if (select) select.value = savedLang;
    loadLanguage(savedLang);
  }, 100);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLanguage);
} else {
  initLanguage();
}
