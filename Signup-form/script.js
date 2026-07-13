// ---- Simulated backend state (in place of a real API) ----
const registeredEmails = new Set(['taken@example.com', 'demo@signalline.io']);

// Simulated POST /api/signup — validates, checks duplicates, has network latency,
// and occasionally simulates a transient server error to exercise error handling.
// Replace this function's body with a real `fetch('/api/signup', {...})` call
// when wiring up an actual backend.
function fakeApiSignup(payload){
  return new Promise((resolve) => {
    const latency = 900 + Math.random() * 700;
    setTimeout(() => {
      // Server-side validation (never trust the client alone)
      if (!payload.name || payload.name.trim().length < 2){
        return resolve({ ok:false, status:422, error:'name', message:'Name must be at least 2 characters.' });
      }
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(payload.email)){
        return resolve({ ok:false, status:422, error:'email', message:'That email address looks invalid.' });
      }
      if (registeredEmails.has(payload.email.toLowerCase())){
        return resolve({ ok:false, status:409, error:'duplicate', message:'That email is already on the waitlist.' });
      }
      // Rare simulated transient failure, to show recoverable error handling
      if (Math.random() < 0.06){
        return resolve({ ok:false, status:500, error:'server', message:'Something went wrong on our end. Try again.' });
      }
      registeredEmails.add(payload.email.toLowerCase());
      resolve({ ok:true, status:201, message:'You\'re on the list.' });
    }, latency);
  });
}

(function(){
  // ---- DOM refs ----
  const form = document.getElementById('signupForm');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const submitBtn = document.getElementById('submitBtn');
  const spinner = document.getElementById('spinner');
  const btnLabel = document.getElementById('btnLabel');
  const banner = document.getElementById('banner');

  // ---- Guard against double-submit / rapid clicks (debounce + in-flight lock) ----
  let isSubmitting = false;
  let debounceTimer = null;
  const DEBOUNCE_MS = 400;

  function setBanner(kind, text){
    banner.className = 'banner show ' + kind;
    banner.textContent = text;
  }
  function clearBanner(){
    banner.className = 'banner';
    banner.textContent = '';
  }

  function clearFieldErrors(){
    nameError.textContent = '';
    emailError.textContent = '';
    nameInput.classList.remove('invalid');
    emailInput.classList.remove('invalid');
  }

  function validateClientSide(){
    let valid = true;
    clearFieldErrors();
    if (nameInput.value.trim().length < 2){
      nameError.textContent = 'Enter your full name.';
      nameInput.classList.add('invalid');
      valid = false;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(emailInput.value.trim())){
      emailError.textContent = 'Enter a valid email address.';
      emailInput.classList.add('invalid');
      valid = false;
    }
    return valid;
  }

  function setPendingUI(){
    submitBtn.disabled = true;
    spinner.classList.add('show');
    btnLabel.textContent = 'Checking…';
  }
  function resetButtonUI(){
    submitBtn.disabled = false;
    spinner.classList.remove('show');
    btnLabel.textContent = 'Request access';
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();

    // Debounce: silently ignore clicks that arrive faster than DEBOUNCE_MS apart
    if (debounceTimer){
      return;
    }
    debounceTimer = setTimeout(() => { debounceTimer = null; }, DEBOUNCE_MS);

    // Hard lock: never allow a second request while one is in flight
    if (isSubmitting){
      return;
    }

    clearBanner();
    if (!validateClientSide()){
      return;
    }

    const payload = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim()
    };

    isSubmitting = true;
    setPendingUI();

    // Optimistic UI: tell the user it looks good while the real check runs,
    // but don't claim success until the server confirms it.
    setBanner('pending', 'Looks good — confirming with the server…');

    fakeApiSignup(payload)
      .then(function(res){
        if (res.ok){
          setBanner('success', res.message);
          form.reset();
        } else if (res.status === 409){
          emailInput.classList.add('invalid');
          emailError.textContent = res.message;
          setBanner('error', res.message);
        } else if (res.status === 422){
          setBanner('error', res.message);
        } else {
          setBanner('error', res.message + ' Nothing was saved — safe to retry.');
        }
      })
      .catch(function(){
        // Network failure path — page still stays responsive
        setBanner('error', 'Couldn\'t reach the server. Check your connection and try again.');
      })
      .finally(function(){
        isSubmitting = false;
        resetButtonUI();
      });
  });

  // Clear a field's error as the user edits it (doesn't touch the button state)
  [nameInput, emailInput].forEach(function(input){
    input.addEventListener('input', function(){
      input.classList.remove('invalid');
      if (input === nameInput) nameError.textContent = '';
      if (input === emailInput) emailError.textContent = '';
    });
  });
})();