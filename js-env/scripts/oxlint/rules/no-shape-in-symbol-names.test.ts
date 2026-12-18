import { RuleTester } from 'oxlint/plugins-dev';
import { noForbiddenTermInSymbolNamesRule } from './no-shape-in-symbol-names.ts';

const tester = new RuleTester({
  languageOptions: { parserOptions: { lang: 'ts' } },
});
const tsx = { parserOptions: { lang: 'tsx' } } as const;

function forbidden(name: string) {
  return { messageId: 'forbiddenSymbolName', data: { name } };
}

tester.run(
  'anti-slop/no-shape-in-symbol-names',
  noForbiddenTermInSymbolNamesRule,
  {
    valid: [
      'const user = loadUser();',
      'const label = "shape";',
      '// The shape of the response is checked at the boundary.\nconst response = fetchResponse();',
      'type User = { name: string };',
      {
        code: 'const element = <Profile name="shape" />;',
        languageOptions: tsx,
      },
    ],
    invalid: [
      { code: 'const shape = 1;', errors: [forbidden('shape')] },
      {
        code: 'function getUserShape() {}',
        errors: [forbidden('getUserShape')],
      },
      { code: 'type SHAPE_KEY = string;', errors: [forbidden('SHAPE_KEY')] },
      {
        code: 'const shape = 1;\nuse(shape);',
        errors: [forbidden('shape'), forbidden('shape')],
      },
      { code: 'record.shaped = true;', errors: [forbidden('shaped')] },
      {
        code: 'class Account { #shape = 1; }',
        errors: [forbidden('shape')],
      },
      {
        code: 'const element = <Shape />;',
        languageOptions: tsx,
        errors: [forbidden('Shape')],
      },
    ],
  },
);
