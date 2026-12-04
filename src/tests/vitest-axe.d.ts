import "vitest";

declare module "vitest" {
  interface Assertion<R = unknown, _T = unknown> {
    toHaveNoViolations(): R;
  }
  interface AsymmetricMatchersContaining {
    toHaveNoViolations(): unknown;
  }
}
