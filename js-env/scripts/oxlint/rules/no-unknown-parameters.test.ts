import { RuleTester } from 'oxlint/plugins-dev';
import { noUnknownParametersRule } from './no-unknown-parameters.ts';

const tester = new RuleTester({
  languageOptions: { parserOptions: { lang: 'ts' } },
});

function unknownParameter(parameter: string) {
  return { messageId: 'unknownParameter', data: { parameter } };
}

tester.run('anti-slop/no-unknown-parameters', noUnknownParametersRule, {
  valid: [
    'function greet(name: string) {}',
    'const identity = (value) => value;',
    'function wrap(cause: unknown) {}',
    'function wrap(cause: unknown = undefined) {}',
    'function collect(values: unknown[]) {}',
    'function collect(...values: unknown[]) {}',
    'let value: unknown;',
    'function parse(input: string): unknown { return input; }',
  ],
  invalid: [
    {
      code: 'function parse(input: unknown) {}',
      errors: [unknownParameter('input')],
    },
    {
      code: 'const parse = function (input: unknown) {};',
      errors: [unknownParameter('input')],
    },
    {
      code: 'const parse = (input: unknown) => input;',
      errors: [unknownParameter('input')],
    },
    {
      code: 'function parse(input: unknown = null) {}',
      errors: [unknownParameter('input')],
    },
    {
      code: 'function parse({ id }: unknown) {}',
      errors: [unknownParameter('{ id }')],
    },
    {
      code: 'function wrap(cause: unknown, detail: unknown) {}',
      errors: [unknownParameter('detail')],
    },
    {
      code: 'class Reader { constructor(private input: unknown) {} }',
      errors: [unknownParameter('input')],
    },
    {
      code: 'abstract class Reader { abstract read(input: unknown): void; }',
      errors: [unknownParameter('input')],
    },
    {
      code: 'declare function parse(input: unknown): void;',
      errors: [unknownParameter('input')],
    },
    {
      code: 'type Parse = (input: unknown) => void;',
      errors: [unknownParameter('input')],
    },
    {
      code: 'type Create = new (input: unknown) => object;',
      errors: [unknownParameter('input')],
    },
    {
      code: 'type Parser = { (input: unknown): void };',
      errors: [unknownParameter('input')],
    },
    {
      code: 'type Factory = { new (input: unknown): object };',
      errors: [unknownParameter('input')],
    },
    {
      code: 'interface Parser { parse(input: unknown): void }',
      errors: [unknownParameter('input')],
    },
  ],
});
