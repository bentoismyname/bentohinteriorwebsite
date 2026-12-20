// Cabinet runs are quoted separately. Round each line to the nearest cent.
(() => {
  const calculator = document.getElementById('cabinetEstimate');
  if (!calculator) return;

  const fields = Array.from(calculator.querySelectorAll('input'));
  const output = calculator.querySelector('output');
  const money = new Intl.NumberFormat('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  function updateEstimate() {
    if (fields.some(field => !field.validity.valid)) {
      output.value = 'Enter zero or more, with up to two decimal places, in each field.';
      return;
    }
    const values = {};
    for (const field of fields) values[field.id] = Math.round(field.valueAsNumber * 100);
    // Lengths are in hundredths of a foot and rates in cents per foot.
    const base = values.baseFeet * values.baseRate;
    const wall = values.wallFeet * values.wallRate;
    const cents = Math.round(base / 100) + Math.round(wall / 100) + values.extras;
    if (![base, wall, cents, ...Object.values(values)].every(Number.isSafeInteger)) {
      output.value = 'Please check the lengths and prices. Those numbers are too large.';
      return;
    }
    output.value = 'S$' + money.format(cents / 100);
  }

  calculator.addEventListener('input', updateEstimate);
  calculator.querySelector('button').addEventListener('click', () => {
    for (const field of fields) field.value = field.defaultValue;
    updateEstimate();
  });
  updateEstimate();
  calculator.hidden = false;
})();
