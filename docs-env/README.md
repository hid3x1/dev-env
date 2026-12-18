# テスト戦略

この文書は、開発者・QA・レビュアー・コーディングエージェントが「どの知識をどこに書き、何をどのテストで確かめるか」を判断するための方針です。AEL、Gherkin と Cucumber、PBT、unit test、integration test、E2E test の責務と、それぞれがやらないことを定めます。

## 基本の考え方

- 正しさは、実行するテストで確かめる。AEL は、設計とコードとテストの対応を記録し、その対応が崩れたら失敗させる。
- 各手法は同じ軸に並ぶものではない。次の3つの軸に分けて考える。

| 軸                         | 該当するもの                                  |
| -------------------------- | --------------------------------------------- |
| 何を書くか（記述）         | AEL、Gherkin                                  |
| どこまでの範囲を確かめるか | unit、integration、E2E                        |
| 入力をどう選ぶか           | 具体例を書く（例ベース）、自動生成する（PBT） |

- PBT は unit や integration の中で使う手法であり、独立したテストの層ではない。
- Gherkin のシナリオは Cucumber で実行する。ステップ定義が差し込むドライバによって、integration（`@api`）としても E2E（`@e2e`）としても動く。

## 全体像

```mermaid
flowchart TB
  subgraph write["書く層：意図と仕様（それ自体は実行しない）"]
    AEL["AEL（.ael/）<br/>ael check で静的検査"]
    GH["Gherkin（docs/features/）<br/>受け入れ基準を具体例で"]
  end
  subgraph run["確かめる層：実行して検証"]
    CU["Cucumber（tests/steps/）<br/>薄いステップ定義"]
    UT["Unit test<br/>部品単体のロジック"]
    IT["Integration test<br/>部品間・DB・API"]
    E2E["E2E test<br/>UI を通した主要導線"]
    PBT["PBT<br/>unit / integration の中で使う"]
  end
  AEL -. "verified_by" .-> GH
  AEL -- "verified_by" --> run
  GH -- "読み込んで実行" --> CU
  CU -- "@api（大半）" --> IT
  CU -- "@e2e（少数）" --> E2E
  PBT -.- UT
  PBT -.- IT
```

テストの数は unit が最も多く、E2E が最も少なくなるようにする。下の層ほど速く、失敗の原因を特定しやすい。上の層ほど遅いが、本番に近い。

## 責務：やること・やらないこと

|                             | 答える問い                             | やること                                                                                                         | やらないこと                                                               |
| --------------------------- | -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| AEL                         | 設計とコードの対応は崩れていないか     | 要件・不変条件・設計判断を記録する。依存の境界を検査する。紐付けたテスト・`.feature`・シグネチャの変更を検知する | テストの実行。振る舞いが正しいことの保証。関数の中身の検査                 |
| Gherkin（`docs/features/`） | 何を達成すべきか                       | 受け入れ基準を業務の言葉と具体例で書く。`@REQ-xxx` タグで要件と対応づける                                        | クリックなどの操作手順。エッジケースの網羅。内部設計                       |
| Cucumber（ステップ定義）    | 合意した振る舞いを実装が満たしているか | 各ステップを実装に結んで実行する。大半は API 経由、`@e2e` だけ UI 経由にする                                     | 業務ロジックを持つこと（ステップは薄く保つ）。シナリオに書かれていない検証 |
| PBT                         | どんな入力でも性質が成り立つか         | 不変条件・往復変換・冪等性などを生成した入力で確かめる。反例を最小の形に縮める                                   | 業務シナリオの説明。どこまで結合するかの決定                               |
| Unit                        | この部品のロジックは正しいか           | 分岐・境界値・エラー処理を確かめる。速く回帰を検知する                                                           | つなぎ目、設定、本物の DB やネットワーク                                   |
| Integration                 | 部品同士や外部と正しくつながるか       | DB・外部 API・キュー・スキーマを確かめる。Cucumber の `@api` シナリオを実行する                                  | ロジックの細かい網羅。UI を含む流れ                                        |
| E2E                         | ユーザーが目的を達成できるか           | Cucumber の `@e2e` シナリオで主要な導線だけを確かめる                                                            | 網羅。失敗した原因の特定                                                   |

## 性質の比較

|                              | 実行                           | 主な読み手                       | 速さ                             | 失敗が意味すること                     |
| ---------------------------- | ------------------------------ | -------------------------------- | -------------------------------- | -------------------------------------- |
| AEL                          | 静的に検査するだけ             | 開発者・エージェント・レビュアー | 速い                             | 設計違反、または紐付けた証拠が変わった |
| Gherkin + Cucumber           | ステップ定義を通して実行される | PO・QA・開発者                   | `@api` は中くらい、`@e2e` は遅い | 合意した受け入れ基準を満たしていない   |
| PBT                          | 実行する                       | 開発者                           | 例を書くテストより重い           | 性質を破る反例が見つかった             |
| Unit                         | 実行する                       | 開発者                           | 速い                             | その部品のロジックの誤り               |
| Integration（`@api` を含む） | 実行する                       | 開発者                           | 中くらい                         | つなぎ目か環境の問題                   |
| E2E（`@e2e`）                | 実行する                       | QA・PO・開発者                   | 遅い                             | どこかが壊れた（場所はわからない）     |

## どの知識をどこに書くか

| 書きたいこと                   | 書く場所                                           | 確かめ方                                                       |
| ------------------------------ | -------------------------------------------------- | -------------------------------------------------------------- |
| なぜこの構造なのか             | AEL の Decision                                    | 関連するルールに違反したとき、`ael check` が理由として表示する |
| A は B に依存してはいけない    | AEL の Component の `forbids`                      | `ael check`                                                    |
| ユーザーが X をすると Y になる | `docs/features/` のシナリオ（`@REQ-xxx` を付ける） | Cucumber の `@api`                                             |
| 特に重要なユーザーの導線       | 同じシナリオに `@e2e` を追加する                   | Cucumber の `@e2e`                                             |
| どんな入力でも成り立つ規則     | AEL の Invariant                                   | PBT。`verified_by` でテストを紐付ける                          |
| 関数やクラスの分岐・境界値     | テストコード                                       | unit                                                           |
| DB や外部 API との契約         | テストコード                                       | integration                                                    |

Scenario Outline の Examples 表が大きくなってきたら、それはエッジケースの網羅になっている。PBT か unit に移す。

## ディレクトリ構成

既存のリポジトリ構成がある場合は、そちらに合わせる。

```text
.ael/                  AEL の spec
docs/features/         Gherkin のシナリオ（受け入れ基準の正本）
tests/steps/           Cucumber のステップ定義（API と E2E で共通）
tests/support/api/     API 経由で操作するドライバ
tests/support/e2e/     UI 経由で操作するドライバ
tests/unit/            unit と PBT
tests/integration/     Cucumber 以外の integration
cucumber.mjs           Cucumber の設定
```

## Gherkin と Cucumber

### シナリオの書き方

- 「何を達成するか」を業務の言葉で書く。クリックや入力のような操作手順は書かず、ステップ定義の中に閉じ込める。
- 各シナリオに、対応する要件の `@REQ-xxx` タグを付ける。
- `.feature` の変更は要件の変更として扱い、レビューを通す。

```gherkin
Feature: 購入

  @REQ-checkout-001 @api @e2e
  Scenario: 在庫のある商品を購入できる
    Given 在庫が1個ある商品がカートに入っている
    When 購入を確定する
    Then 注文が作成される
    And 在庫は0個になる

  @REQ-checkout-002 @api
  Scenario: 在庫がない商品は購入できない
    Given 在庫が0個ある商品がカートに入っている
    When 購入を確定する
    Then 在庫切れで注文が拒否される
```

### タグ

| タグ       | 意味                                              |
| ---------- | ------------------------------------------------- |
| `@REQ-xxx` | 対応する要件。AEL の Requirement と同じ ID を使う |
| `@api`     | API 経由で実行する。CI の integration の段で回す  |
| `@e2e`     | UI を通して実行する。主要な導線だけに付ける       |

### ステップ定義

- 薄く保つ。業務ロジックはアプリケーションの側に置き、ステップ定義には書かない。
- 操作を直接書かず、アプリケーションを操作するドライバを呼ぶ。`@api` では API のドライバ、`@e2e` では UI のドライバを差し込む。こうすると、同じシナリオとステップ定義を両方の段で使える。

```js
// tests/steps/checkout.steps.js（抜粋）
import { Given, When, Then } from "@cucumber/cucumber";
import assert from "node:assert/strict";

Given("在庫が{int}個ある商品がカートに入っている", async function (stock) {
  await this.app.putItemInCart({ stock });
});
When("購入を確定する", async function () {
  this.result = await this.app.checkout();
});
Then("注文が作成される", function () {
  assert.equal(this.result.status, "ordered");
});
```

`this.app` は、`tests/support/api/` または `tests/support/e2e/` の World が用意するドライバ。

### 設定例（cucumber-js）

```js
// cucumber.mjs
const paths = ["docs/features/**/*.feature"];
const steps = "tests/steps/**/*.js";

export default { paths, import: [steps, "tests/support/api/**/*.js"] };

export const api = {
  paths,
  tags: "@api",
  import: [steps, "tests/support/api/**/*.js"],
};

export const e2e = {
  paths,
  tags: "@e2e",
  import: [steps, "tests/support/e2e/**/*.js"],
};
```

```sh
npx cucumber-js --profile api   # @api のシナリオを API ドライバで実行
npx cucumber-js --profile e2e   # @e2e のシナリオを UI ドライバで実行
```

`import` を指定しないと、cucumber-js は feature ファイルの近くからサポートコードを探す。ステップ定義とドライバの場所は必ず明示する。

上の設定とシナリオは、cucumber-js 13.3.0 で上記の2つのコマンドが通ることを確認した（ドライバは仮の実装）。

Java（Cucumber-JVM）を使う場合は、`junit-platform.properties` の `cucumber.features` で feature ファイルの場所を、`cucumber.filter.tags` でタグを指定する。こちらは未検証。

## AEL との結び方

- Requirement とシナリオは、`@REQ-xxx` タグで双方向に追えるようにする。
- Invariant には、検証するテスト（主に PBT）を必ず `verified_by` で紐付ける。AEL は `statement`・`pre`・`post` のような文章を証明しないので、紐付けのない Invariant はただの文章になる。
- `.feature` ファイルも `verified_by` で Requirement に紐付ける（直接指定できるかは未確認）。
- 紐付けたファイルを変えると、`ael lock` でロックを更新するまで `ael check` が失敗する。ロックの更新には spec の承認が要るので、受け入れ基準やテストが黙って弱められることを防げる。
- 承認は自己申告で、シェルを使えるエージェントは `--yes` で通せてしまう。`.ael/` と `docs/features/` は `CODEOWNERS` でレビュー必須にし、CI で `ael check` を強制する。

## CI の実行順

```mermaid
flowchart LR
  A["ael check<br/>静的・LLM なし"] --> B["Unit / PBT<br/>速い・数が多い"]
  B --> C["Integration<br/>@api シナリオを含む"]
  C --> D["E2E<br/>@e2e シナリオ"]
```

速くて安い段から順に回し、前の段で失敗したら後ろの段は回さない。`ael check` は pre-commit でも実行する。

| 段  | 実行するもの | コマンド                                                       |
| --- | ------------ | -------------------------------------------------------------- |
| 1   | AEL の検査   | `ael check`                                                    |
| 2   | unit と PBT  | プロジェクトのテストランナー                                   |
| 3   | integration  | プロジェクトのテストランナーと `npx cucumber-js --profile api` |
| 4   | E2E          | `npx cucumber-js --profile e2e`                                |

## 各手法の限界

- AEL はテストを実行しない。ロックするのはシグネチャだけで、関数の中身は見ない。見えるのは静的な import だけで、紐付けていないものは検査されない。関数の中のロジックの変化は、テストで捕まえる。
- Gherkin は、実行しなければ古くなる。`docs/features/` のシナリオは必ず Cucumber で実行する。
- E2E は遅く、不安定になりやすい。`@e2e` は主要な導線だけに付け、細かい確認は下の層に任せる。

## 未確認事項

- AEL の `verified_by` に `.feature` ファイルを直接指定できるか。
- 使用する言語とテストランナー。設定例は cucumber-js を仮に置いている。
- `@REQ-xxx` の採番規則と、AEL の Requirement の ID との対応のさせ方。

## 参考

- [AEL](https://ael.sh/)（[ドキュメント](https://ael.sh/docs/)、[GitHub](https://github.com/0xff-ai/ael)）
- [cucumber-js の設定](https://github.com/cucumber/cucumber-js/blob/main/docs/configuration.md)
- [Cucumber JUnit Platform Engine](https://github.com/cucumber/cucumber-jvm/tree/main/cucumber-junit-platform-engine)
