import { expect, test } from 'bun:test';

import { samples } from './_samples';
import {
  assertLineFedParity,
  checkInvariants,
  loadLang,
  tokenKinds,
} from './_util';

test('mojo: function, struct, and trait declarations', () => {
  const code = 'struct Counter:\ntrait Countable:\nfn run():\ndef main():\n';
  expect(tokenKinds('mojo', code)).toEqual([
    ['struct', 'keyword.declaration'],
    ['Counter', 'type.class'],
    [':', 'punctuation.delimiter'],
    ['trait', 'keyword.declaration'],
    ['Countable', 'type.class'],
    [':', 'punctuation.delimiter'],
    ['fn', 'keyword.declaration'],
    ['run', 'function.definition'],
    ['()', 'punctuation.bracket'],
    [':', 'punctuation.delimiter'],
    ['def', 'keyword.declaration'],
    ['main', 'function.definition'],
    ['()', 'punctuation.bracket'],
    [':', 'punctuation.delimiter'],
  ]);
});

test('mojo: bindings and compile-time keywords', () => {
  const declarations = ['alias', 'let', 'var', 'ref'];
  const keywords = [
    'comptime',
    'raises',
    'where',
    'type_of',
    'origin_of',
    'conforms_to',
  ];
  expect(tokenKinds('mojo', declarations.join('\n'))).toEqual(
    declarations.map((word) => [word, 'keyword.declaration'])
  );
  expect(tokenKinds('mojo', keywords.join('\n'))).toEqual(
    keywords.map((word) => [word, 'keyword'])
  );
  expect(tokenKinds('mojo', 'var value: element\nref view: element')).toEqual([
    ['var', 'keyword.declaration'],
    ['value', 'variable'],
    [':', 'punctuation.delimiter'],
    ['element', 'type'],
    ['ref', 'keyword.declaration'],
    ['view', 'variable'],
    [':', 'punctuation.delimiter'],
    ['element', 'type'],
  ]);
});

test('mojo: ownership prefixes retain the following parameter', () => {
  for (const convention of [
    'mut',
    'imm',
    'out',
    'deinit',
    'owned',
    'borrowed',
    'inout',
    'var',
    'ref',
  ]) {
    expect(
      tokenKinds('mojo', `def consume(${convention} value: Int):`)
    ).toEqual([
      ['def', 'keyword.declaration'],
      ['consume', 'function.definition'],
      ['(', 'punctuation.bracket'],
      [
        convention,
        convention === 'var' || convention === 'ref'
          ? 'keyword.declaration'
          : 'keyword',
      ],
      ['value', 'variable.parameter'],
      [':', 'punctuation.delimiter'],
      ['Int', 'type.builtin'],
      [')', 'punctuation.bracket'],
      [':', 'punctuation.delimiter'],
    ]);
  }
});

test('mojo: builtin scalar, container, and SIMD types', () => {
  const types = [
    'Bool',
    'Int',
    'UInt',
    'Int8',
    'Int16',
    'Int32',
    'Int64',
    'Int128',
    'Int256',
    'UInt8',
    'UInt16',
    'UInt32',
    'UInt64',
    'UInt128',
    'UInt256',
    'Float16',
    'Float32',
    'Float64',
    'BFloat16',
    'SIMD',
    'DType',
    'String',
    'StringLiteral',
    'IntLiteral',
    'FloatLiteral',
    'NoneType',
    'List',
    'Dict',
    'Tuple',
    'Set',
    'Optional',
    'UnsafePointer',
    'Self',
  ];
  expect(tokenKinds('mojo', types.join('\n'))).toEqual(
    types.map((word) => [word, 'type.builtin'])
  );
});

test('mojo: conventions, members, and longer identifiers remain names', () => {
  for (const name of [
    'mut',
    'imm',
    'out',
    'deinit',
    'owned',
    'borrowed',
    'inout',
    'variety',
    'alias_name',
    'comptime_value',
    'Int32x',
    'float32',
  ]) {
    expect(tokenKinds('mojo', `${name} = 1`)[0]).toEqual([
      name,
      name === 'Int32x' ? 'type' : 'variable',
    ]);
  }
  for (const name of [
    'mut',
    'imm',
    'out',
    'deinit',
    'owned',
    'borrowed',
    'inout',
  ]) {
    expect(tokenKinds('mojo', `def consume(${name}: Int):`)[3]).toEqual([
      name,
      'variable.parameter',
    ]);
  }
  expect(tokenKinds('mojo', 'obj.struct\nobj.mut\nobj.Int\nobj.fn()')).toEqual([
    ['obj', 'variable'],
    ['.', 'punctuation.delimiter'],
    ['struct', 'property'],
    ['obj', 'variable'],
    ['.', 'punctuation.delimiter'],
    ['mut', 'property'],
    ['obj', 'variable'],
    ['.', 'punctuation.delimiter'],
    ['Int', 'property'],
    ['obj', 'variable'],
    ['.', 'punctuation.delimiter'],
    ['fn', 'function.method'],
    ['()', 'punctuation.bracket'],
  ]);
});

test('mojo: Python names keep their existing classification', () => {
  const names = [
    'fn',
    'struct',
    'trait',
    'alias',
    'let',
    'var',
    'ref',
    'comptime',
    'mut',
    'imm',
    'out',
    'deinit',
    'owned',
    'borrowed',
    'inout',
    'raises',
    'where',
  ];
  expect(tokenKinds('python', names.join('\n'))).toEqual(
    names.map((word) => [word, 'variable'])
  );
  expect(tokenKinds('python', 'Int\nSIMD\nSelf')).toEqual([
    ['Int', 'type'],
    ['SIMD', 'constant'],
    ['Self', 'type'],
  ]);
});

test('mojo: strings, decorators, imports, and signatures stream line-fed', () => {
  const { code } = samples.mojo;
  const mojo = loadLang('mojo', '$hlMojo');
  checkInvariants(mojo.hl, code);
  assertLineFedParity('mojo', code);
  assertLineFedParity('mojo', code.replaceAll('\n', '\r\n'));
});
