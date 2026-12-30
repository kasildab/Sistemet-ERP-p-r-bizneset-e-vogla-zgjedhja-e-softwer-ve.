import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

test('Demonstrimi i paketuar me elemente të simuluara',()=>{
  const html=readFileSync(new URL('../demo.html',import.meta.url),'utf8');
  const elements=new Map();
  for(const [,id] of html.matchAll(/ id="([^"]+)"/g)){
    assert.ok(!elements.has(id));
    elements.set(id,{
      setAttribute(){},replaceChildren(){},insertRow(){return {insertCell(){return {}}}},
      get valueAsNumber(){return Number(this.value)},
      get validity(){return {valid:this.value!==''}}
    });
  }
  const byId=id=>elements.get(id);
  vm.runInNewContext(html.split('<script>')[1].split('</script>')[0],{document:{getElementById:byId}});
  assert.equal(byId('apply').disabled,true);
  assert.equal(byId('due').textContent,'12.000,00');
  byId('received').value=10;
  byId('received').oninput();
  assert.equal(byId('apply').disabled,false);
  byId('apply').onclick();
  assert.equal(byId('due').textContent,'7.000,00');
  byId('amount').value=7001;
  byId('apply').onclick();
  assert.match(byId('error').textContent,/Shuma/);
  byId('amount').value=7000;
  byId('apply').onclick();
  assert.equal(byId('due').textContent,'0,00');
  assert.equal(byId('apply').disabled,true);
  byId('normal').onclick();
  byId('unit').value=1200;
  byId('unit').oninput();
  assert.equal(byId('apply').disabled,true);
  assert.match(byId('notice').textContent,/Çmimi/);
});
