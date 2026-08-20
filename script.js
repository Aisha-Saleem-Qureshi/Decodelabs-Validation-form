(function () {
  const form = document.getElementById("checkpointForm");
  const banner = document.getElementById("banner");
  const submitBtn = document.getElementById("submitBtn");

  // mobile nav toggle
  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });
  }

  // password show/hide icons
  const eyeOpen =
    '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7Z"/><circle cx="12" cy="12" r="3"/>';
  const eyeOff =
    '<path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a20.3 20.3 0 0 1 4.22-5.06M9.9 4.24A9.1 9.1 0 0 1 12 4c7 0 11 7 11 7a20.3 20.3 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>';

  function wireToggle(btnId, iconId, inputEl) {
    const btn = document.getElementById(btnId);
    const icon = document.getElementById(iconId);
    if (!btn || !icon || !inputEl) return;
    btn.addEventListener("click", function () {
      const isHidden = inputEl.getAttribute("type") === "password";
      inputEl.setAttribute("type", isHidden ? "text" : "password");
      icon.innerHTML = isHidden ? eyeOff : eyeOpen;
      btn.setAttribute(
        "aria-label",
        isHidden ? "Hide password" : "Show password",
      );
      btn.setAttribute("aria-pressed", isHidden ? "true" : "false");
    });
  }

  const fields = {
    name: {
      el: document.getElementById("name"),
      err: document.getElementById("name-error"),
      validate: (v) => {
        if (v.trim() === "")
          return "Name cannot be empty. Enter your full name to continue.";
        if (v.trim().length < 2)
          return "Name looks too short. Use at least 2 characters.";
        return "";
      },
    },
    email: {
      el: document.getElementById("email"),
      err: document.getElementById("email-error"),
      validate: (v) => {
        if (v.trim() === "")
          return "Email is required to create your checkpoint pass.";
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!re.test(v.trim()))
          return 'That doesn\'t look like a valid email — check for a missing "@" or domain.';
        return "";
      },
    },
    password: {
      el: document.getElementById("password"),
      err: document.getElementById("password-error"),
      validate: (v) => {
        if (v === "")
          return "Password is required. See the scanner panel for the rules.";
        // lookaheads: uppercase, lowercase, digit, special char, min 8 length
        const re =
          /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/;
        if (!re.test(v))
          return "Password fails one or more scanners. Check the panel on the right.";
        return "";
      },
    },
    confirm: {
      el: document.getElementById("confirm"),
      err: document.getElementById("confirm-error"),
      validate: (v) => {
        if (v === "") return "Please confirm your password.";
        if (v !== fields.password.el.value)
          return "Confirm Password must match Password exactly.";
        return "";
      },
    },
  };

  wireToggle("toggle-password", "icon-password", fields.password.el);
  wireToggle("toggle-confirm", "icon-confirm", fields.confirm.el);

  function setFieldState(key, message) {
    const f = fields[key];
    if (message) {
      f.el.setAttribute("aria-invalid", "true");
      f.el.classList.remove("valid");
      f.err.textContent = message;
      f.err.classList.add("show");
    } else {
      f.el.removeAttribute("aria-invalid");
      f.el.classList.add("valid");
      f.err.textContent = "";
      f.err.classList.remove("show");
    }
  }

  function validateField(key) {
    const f = fields[key];
    const msg = f.validate(f.el.value);
    setFieldState(key, msg);
    return msg === "";
  }

  // validate on blur only, so errors don't fire on every keystroke
  Object.keys(fields).forEach((key) => {
    fields[key].el.addEventListener("blur", () => validateField(key));
  });

  const scannerRules = {
    len: {
      test: (v) => v.length >= 8,
      node: document.getElementById("rule-len"),
    },
    upper: {
      test: (v) => /[A-Z]/.test(v),
      node: document.getElementById("rule-upper"),
    },
    lower: {
      test: (v) => /[a-z]/.test(v),
      node: document.getElementById("rule-lower"),
    },
    digit: {
      test: (v) => /[0-9]/.test(v),
      node: document.getElementById("rule-digit"),
    },
    special: {
      test: (v) => /[#?!@$%^&*-]/.test(v),
      node: document.getElementById("rule-special"),
    },
  };

  fields.password.el.addEventListener("input", () => {
    const v = fields.password.el.value;
    Object.values(scannerRules).forEach((rule) => {
      rule.node.classList.toggle("met", rule.test(v));
    });
    if (fields.confirm.el.value !== "") {
      validateField("confirm");
    }
  });

  function showBanner(type, message, payload) {
    banner.className = "status-banner show " + type;
    banner.innerHTML = message + (payload ? "<pre>" + payload + "</pre>" : "");
    banner.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function handleSubmit(event) {
    if (event && typeof event.preventDefault === "function")
      event.preventDefault();

    const results = Object.keys(fields).map(validateField);
    const allValid = results.every(Boolean);

    if (!allValid) {
      showBanner(
        "error",
        "⚠ Submission blocked. Fix the highlighted fields below and try again.",
      );
      const firstInvalid = Object.keys(fields).find(
        (k) => fields[k].el.getAttribute("aria-invalid") === "true",
      );
      if (firstInvalid) fields[firstInvalid].el.focus();
      return false;
    }

    const payload = {
      name: fields.name.el.value.trim(),
      email: fields.email.el.value.trim(),
      password: "••••••••",
    };

    showBanner(
      "success",
      "✓ Payload approved and packaged for transmission.",
      JSON.stringify(payload, null, 2),
    );
    form.reset();
    Object.keys(fields).forEach((key) => {
      fields[key].el.removeAttribute("aria-invalid");
      fields[key].el.classList.remove("valid");
      fields[key].err.classList.remove("show");
    });
    Object.values(scannerRules).forEach((rule) =>
      rule.node.classList.remove("met"),
    );
    return false;
  }

  // bind both submit event and button click for reliability across environments
  form.addEventListener("submit", handleSubmit);
  if (submitBtn) {
    submitBtn.addEventListener("click", function (event) {
      event.preventDefault();
      handleSubmit(event);
    });
  }
})();
