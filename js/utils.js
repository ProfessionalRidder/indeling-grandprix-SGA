window.app = window.app || {};

const date = new Date();
const CURRENT_MONTH = date.getMonth();
const CURRENT_YEAR = date.getFullYear();

shuffleArray = function(array) {
  const result = [...array] 
  for(let i = result.length -1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i+1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

numberToLetter = function(num) {
  // Outputs the num-th capital letter of the alphabet.
  // 1 -> A, 2 -> B, 3 -> C, etc.
  if (!Number.isInteger(num)) {
    throw TypeError('num must be Integer');
  }
  // I don't really want to worry about this next exception, since
  // it may be possible that there are more than 26 groups before
  // adding any breakpoints. In that case, the names will be 'strange',
  // but nothing will break. This is more desirable than having extra
  // code elsewhere, at least for now.
  /*if (n < 1 || n > 26) {
    throw new RangeError('Input must be between 1 and 26');
  }*/
  return String.fromCharCode(64 + num);
}


function isPositiveInteger(value) {
  return Number.isInteger(value) && value > 0;
}

function assertPositiveInteger(value, name = 'value') {
  if (!isPositiveInteger(value)) {
    throw new TypeError(`${name} must be a positive integer`);
  }
}

function assertNonNegativeInteger(value, name = 'value') {
  if (!Number.isInteger(value) || value < 0) {
    throw new TypeError(`${name} must be a non-negative integer`);
  }
}

function assertNoDuplicates(array) {
  const seen = new Set();
  for (const item of array) {
    if (seen.has(item)) throw new Error(`Expected array to have no duplicates, but instead found duplicate entry: ${item}`);
    seen.add(item);
  }
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function zip(a,b) {
  return a.flatMap((k, i) => [k, b[i]]);
}