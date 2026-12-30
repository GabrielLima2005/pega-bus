const assert = require('node:assert/strict');
const { registerHooks } = require('node:module');
const { readFileSync } = require('node:fs');
const { test } = require('node:test');
const { createElement } = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const ts = require('typescript');

// Renderiza o mesmo componente usado pelo Expo Web, sem iniciar o GPS ou a API.
const hooks = registerHooks({
  resolve(name, context, next) {
    if (name === 'react-native') return next('react-native-web', context);
    if (name === '../lib/time' || name === '../theme') return next(name + '.ts', context);
    return next(name, context);
  },
  load(url, context, next) {
    if (!/\.tsx?$/.test(url)) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(new URL(url), 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
    });
    return { format: 'commonjs', source: outputText, shortCircuit: true };
  },
});
const { VehicleList } = require('../src/components/VehicleList.tsx');
hooks.deregister();

function renderList(adapted) {
  const arrivals = Array.from({ length: 9 }, (_, i) => ({
    vehicleId: 'TESTE-' + (i + 1),
    minutes: i + 1,
    predictedTime: '10:0' + (i + 1),
    accessible: adapted.includes(i + 1),
  }));
  return renderToStaticMarkup(createElement(VehicleList, { arrivals, loading: false }))
    .replace(/<[^>]+>/g, ' ');
}

test('identifica o primeiro ônibus acessível mesmo depois das seis previsões', () => {
  const text = renderList([7, 9]);
  assert.match(text, /Próximo veículo acessível: TESTE-7 às 10:07/);
  assert.doesNotMatch(text, /TESTE-9/);
  assert.match(text, /Veículo TESTE-1.*PRÓXIMO.*Veículo TESTE-6.*\+3 veículo/);
});

test('não duplica o aviso quando o sexto veículo já é acessível', () => {
  const text = renderList([6, 7]);
  assert.match(text, /Veículo TESTE-6\s+Acessível/);
  assert.doesNotMatch(text, /Próximo veículo acessível/);
});

test('não anuncia acessibilidade sem confirmação', () => {
  assert.doesNotMatch(renderList([]), /acessível/i);
});
