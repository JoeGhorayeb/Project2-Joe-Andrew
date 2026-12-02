// HTML forms send one checked checkbox as a string and several as an array
module.exports = (value) => (value === undefined ? [] : [].concat(value));
