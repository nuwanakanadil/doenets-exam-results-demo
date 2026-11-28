const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const mainNav = document.querySelector('.main-nav');
const siteHeader = document.querySelector('.site-header');
const returnToTop = document.querySelector('#return-to-top');
const form = document.querySelector('#lookup-form');
const message = document.querySelector('#form-message');
const examSelect = document.querySelector('#exam');
const yearSelect = document.querySelector('#year');
const searchType = document.querySelector('#search-type');
const queryInput = document.querySelector('#query');
const inlineResult = document.querySelector('#inline-result');
const inlineResultClose = document.querySelector('#inline-result-close');
const inlinePrint = document.querySelector('#inline-print');
const inlineOtherResults = document.querySelector('#inline-other-results');
const postActions = document.querySelector('#post-actions');

let captchaVerified = false;
let navStickPoint = 0;

const indexPlaceholders = {
  al: 'Enter Your AL index',
  ol: 'Enter Your OL index',
  grade5: 'Enter Your Grade 5 index'
};

function updateSearchInput() {
  const hasExam = Boolean(examSelect.value);
  const hasYear = Boolean(yearSelect.value);
  const useNic = searchType.value === 'NIC';

  queryInput.disabled = !(hasExam && hasYear);
  queryInput.placeholder = useNic
    ? 'Enter Your NIC number'
    : (indexPlaceholders[examSelect.value] || 'Search By ...');

  queryInput.maxLength = useNic
    ? 12
    : (examSelect.value === 'ol' ? 8 : 7);
}

function measureNavigation() {
  mainNav.classList.remove('is-stuck');
  siteHeader.classList.remove('nav-stuck');
  navStickPoint = 280;
  siteHeader.style.setProperty('--nav-space', `${mainNav.offsetHeight}px`);
  updateNavigationState();
}

function updateNavigationState() {
  const isStuck = window.scrollY >= navStickPoint;
  mainNav.classList.toggle('is-stuck', isStuck);
  siteHeader.classList.toggle('nav-stuck', isStuck);
  returnToTop.hidden = window.scrollY <= 200;
}

window.onHcaptchaSuccess = () => {
  captchaVerified = true;
  if (message.textContent === 'Please complete every field and confirm the human check.') {
    message.textContent = '';
  }
};

window.onHcaptchaExpired = () => {
  captchaVerified = false;
};

window.onHcaptchaError = () => {
  captchaVerified = false;
};

function resetCaptcha() {
  captchaVerified = false;
  if (window.hcaptcha && typeof window.hcaptcha.reset === 'function') {
    window.hcaptcha.reset();
  }
}

function hideInlineResult() {
  inlineResult.hidden = true;
  postActions.hidden = true;
}

function showInlineResult(exam, year) {
  const selectedExamLabel = examSelect.options[examSelect.selectedIndex].textContent.trim();
  const displayExam = exam === 'al'
    ? selectedExamLabel
    : selectedExamLabel.replace(/ Examination$/i, ' EXAMINATION');

  document.querySelector('#inline-result-exam').textContent = displayExam;
  document.querySelector('#inline-result-year').textContent = year;
  document.querySelector('#inline-info-exam').textContent = displayExam;
  document.querySelector('#inline-info-year').textContent = year;
  inlineResult.hidden = false;
  postActions.hidden = false;
  if (window.matchMedia('(max-width: 820px)').matches) {
    window.setTimeout(() => inlineResult.scrollIntoView({ behavior: 'smooth', block: 'start' }), 0);
  }
}

examSelect.addEventListener('change', updateSearchInput);
yearSelect.addEventListener('change', updateSearchInput);
searchType.addEventListener('change', updateSearchInput);
window.addEventListener('scroll', updateNavigationState, { passive: true });
window.addEventListener('resize', measureNavigation);
window.addEventListener('load', measureNavigation);
returnToTop.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

inlineResultClose.addEventListener('click', hideInlineResult);
inlinePrint.addEventListener('click', () => window.print());
inlineOtherResults.addEventListener('click', () => {
  form.reset();
  hideInlineResult();
  document.querySelector('#results-title').scrollIntoView({ behavior: 'smooth', block: 'start' });
});

menuToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});

form.addEventListener('reset', () => {
  window.setTimeout(() => {
    message.textContent = '';
    updateSearchInput();
    resetCaptcha();
    hideInlineResult();
  }, 0);
});

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const exam = document.querySelector('#exam').value;
  const year = document.querySelector('#year').value;
  const query = document.querySelector('#query').value.trim();
  const hasCaptchaToken = captchaVerified || Boolean(
    window.hcaptcha && typeof window.hcaptcha.getResponse === 'function' && window.hcaptcha.getResponse()
  );
  if (!exam || !year || !query || !hasCaptchaToken) {
    message.textContent = 'Please complete every field and confirm the human check.';
    return;
  }

  message.textContent = '';
  showInlineResult(exam, year);
});

measureNavigation();
hideInlineResult();
