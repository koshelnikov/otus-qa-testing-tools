/// <reference types="codeceptjs" />

export {};

declare global {
  namespace CodeceptJS {
    interface I extends Playwright {}
  }
}

