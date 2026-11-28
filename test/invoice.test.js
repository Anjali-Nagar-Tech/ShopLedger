'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function item(id, name, price, qty, hsn, gstRate) {
  return { id: id, name: name, sku: 'SKU-' + id, price: price, qty: qty, hsn: hsn, gstRate: gstRate };
}

var cases = [
  {
    name: 'CURRENT BEHAVIOUR: order #1001-style 5% and 12% lines without a coupon',
    order: {
      id: 1001,
      coupon: '',
      items: [
        item(6, 'A2 Gir Cow Ghee 500ml', 450, 2, '0405', 12),
        item(2, 'Unpolished Toor Dal 1kg', 165, 2, '0713', 5)
      ]
    },
    invoiceExpected: { subtotal: 1230, discount: 0, tax: 124.5, cgst: 62.25, sgst: 62.25, total: 1354.5, rates: [12, 5] },
    pricingExpected: { subtotal: 1230, discount: 0, tax: 124.5, total: 1354.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: order #1002 SAVE10 discounts subtotal before GST',
    order: {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        item(1, 'Indrayani Basmati Rice 5kg', 640, 1, '1006', 5),
        item(4, 'Cold-Pressed Sunflower Oil 1L', 190, 2, '1512', 5)
      ]
    },
    invoiceExpected: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9, rates: [5, 5] },
    pricingExpected: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 }
  },
  {
    name: 'CURRENT BEHAVIOUR: order #1004 SAVE10 applies its configured cap before GST',
    order: {
      id: 1004,
      coupon: 'SAVE10',
      items: [item(5, 'Cold-Pressed Groundnut Oil 5L', 1120, 2, '1508', 5)]
    },
    invoiceExpected: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, rates: [5] },
    pricingExpected: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: order #1008 all-18% items without a coupon match pricing totals',
    order: {
      id: 1008,
      coupon: '',
      items: [
        item(8, 'Assam CTC Masala Chai 250g', 140, 1, '0902', 18),
        item(12, 'Kokum Sherbet Concentrate 750ml', 180, 2, '2106', 18)
      ]
    },
    invoiceExpected: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590, rates: [18, 18] },
    pricingExpected: { subtotal: 500, discount: 0, tax: 90, total: 590 }
  }
];

cases.forEach(function (scenario) {
  test(scenario.name, function () {
    var invoiceFigures = invoice.computeInvoiceFigures(scenario.order);
    var pricingFigures = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepEqual({
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      rates: invoiceFigures.rows.map(function (row) { return row.gstPercent; })
    }, scenario.invoiceExpected);

    assert.deepEqual({
      subtotal: pricingFigures.subtotal,
      discount: pricingFigures.discount,
      tax: pricingFigures.tax,
      total: pricingFigures.total
    }, scenario.pricingExpected);
  });
});

test('Invoice figures match checkout figures for HSN tax and capped pre-tax coupon discounts', function () {
  cases.forEach(function (scenario) {
    var invoiceFigures = invoice.computeInvoiceFigures(scenario.order);
    var pricingFigures = pricing.computeTotals(scenario.order.items, scenario.order.coupon);

    assert.deepEqual({
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      rows: invoiceFigures.rows.map(function (row) {
        return { gstPercent: row.gstPercent, lineTax: row.lineTax };
      })
    }, {
      subtotal: pricingFigures.subtotal,
      discount: pricingFigures.discount,
      tax: pricingFigures.tax,
      cgst: pricingFigures.cgst,
      sgst: pricingFigures.sgst,
      total: pricingFigures.total,
      rows: pricingFigures.lines.map(function (line) {
        return { gstPercent: line.gstPercent, lineTax: line.tax };
      })
    }, scenario.name);
  });
});
