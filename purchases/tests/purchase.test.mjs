import test from 'node:test';
import assert from 'node:assert/strict';
import {assess,previewPayment} from '../src/purchase.mjs';
function example() {
  const item = {supplier:'F01',item:'A4',qty:10};
  return {
    order:{...item,id:'UB-01',unit:100000},
    receipt:{...item,id:'FH-01',orderId:'UB-01'},
    invoice:{...item,id:'FB-01',orderId:'UB-01',unit:100000,taxBps:2000}
  };
}
test('Vlera, TVSH-ja dhe detyrimi në të qindta leku',()=>{
  const r=assess(example());
  assert.deepEqual([r.net,r.tax,r.total,r.balance],[1000000,200000,1200000,1200000]);
  assert.equal(r.postings.reduce((s,e)=>s+e.amount,0),r.total);
  assert.deepEqual(r.postings.map(e=>[e.debit,e.credit]),[['Mallra','Furnitorë'],['TVSH e zbritshme','Furnitorë']]);
  assert.equal(r.status,'Papaguar');
  assert.ok(r.canPay);
});
test('Shembulli i leksionit 3, f. 12, pa ndarje TVSH-je',()=>{
  const d=example();d.order.unit=d.invoice.unit=1300000;d.invoice.taxBps=0;
  assert.deepEqual(assess(d).postings,[{debit:'Mallra',credit:'Furnitorë',amount:13000000}]);
});
test('10 / 8 / 10 ruan vlerën e faturës, pa postim automatik ose pagesë',()=>{
  const d=example();d.receipt.qty=8;const r=assess(d);
  assert.deepEqual(r.differences,['Sasia']);assert.equal(r.balance,1200000);
  assert.deepEqual(r.postings,[]);assert.equal(r.canPay,false);
  assert.throws(()=>previewPayment(d,1),/bllokuar/);
  d.receipt.qty=10;assert.ok(assess(d).canPay);
});
for(const [field,value,label] of [['orderId','02','Urdhri'],['supplier','F02','Furnitori'],['item','A5','Artikulli'],['unit',110000,'Çmimi'],['qty',9,'Sasia']]) {
  test('Bllokim për mospërputhje në faturë / '+label,()=>{
    const d=example();d.invoice[field]=value;
    assert.deepEqual(assess(d).differences,[label]);assert.throws(()=>previewPayment(d,100));
  });
}
test('Pagesë e pjesshme dhe shlyerje me bankë',()=>{
  const d=example();const a=previewPayment(d,500000);
  assert.equal(a.updated.balance,700000);assert.equal(a.updated.status,'Paguar pjesërisht');
  assert.deepEqual(a.payment,{debit:'Furnitorë',credit:'Banka',amount:500000});
  assert.equal(previewPayment({...d,paid:500000},700000).updated.status,'Paguar');
  assert.equal(assess(d).balance,1200000);
});
test('Shlyerja e menjëhershme me arkë',()=>{
  const r=previewPayment(example(),1200000,'Arka');
  assert.equal(r.updated.balance,0);assert.equal(r.updated.canPay,false);
  assert.equal(r.payment.credit,'Arka');
});
test('Ndalohen mbipagesa, shuma zero dhe shlyerja e përsëritur',()=>{
  for(const n of [0,-1,1200001,0.2,NaN]) assert.throws(()=>previewPayment(example(),n));
  assert.throws(()=>previewPayment({...example(),paid:1200000},1));
  assert.throws(()=>previewPayment({...example(),paid:1199999},2));
});
test('Rrumbullakim i gjysmës së një të qindtës lart',()=>{
  const d=example();d.order.unit=d.invoice.unit=1;d.invoice.taxBps=500;
  assert.equal(assess(d).tax,1);
});
test('Refuzohen sasitë e gabuara, TVSH-ja e pavlefshme dhe tejkalimi numerik',()=>{
  for(const [k,n] of [['qty',0],['qty',-1],['qty',1.5],['taxBps',10001],['taxBps',-1],['unit',Number.MAX_SAFE_INTEGER]]) {
    const d=example();d.invoice[k]=n;assert.throws(()=>assess(d));
  }
});
test('Pa referencë ose pa fletëhyrje nuk bëhet pagesë',()=>{
  const d=example();d.receipt.id=' ';assert.throws(()=>previewPayment(d,1));
  delete d.receipt;assert.throws(()=>previewPayment(d,1));
});
