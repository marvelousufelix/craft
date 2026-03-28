/**
 * Minimal ambient declarations for Jest and @testing-library/react globals.
 * Covers the gap before node_modules are installed.
 * Once `npm install` runs, @types/jest and @testing-library/jest-dom take over.
 */

// ---------------------------------------------------------------------------
// Jest globals
// ---------------------------------------------------------------------------
declare function describe(name: string, fn: () => void): void;
declare function it(name: string, fn: () => void | Promise<void>): void;
declare function test(name: string, fn: () => void | Promise<void>): void;
declare function beforeEach(fn: () => void | Promise<void>): void;
declare function afterEach(fn: () => void | Promise<void>): void;
declare function beforeAll(fn: () => void | Promise<void>): void;
declare function afterAll(fn: () => void | Promise<void>): void;

declare function expect(value: unknown): jest.Matchers;

declare namespace jest {
  function mock(moduleName: string, factory?: () => unknown): void;
  function clearAllMocks(): void;
  function fn<T = unknown>(): Mock<T>;
  function spyOn(obj: object, method: string): Mock;

  interface Mock<T = unknown> {
    (...args: unknown[]): T;
    mockResolvedValue(value: unknown): this;
    mockRejectedValue(value: unknown): this;
    mockReturnValue(value: unknown): this;
    mockImplementation(fn: (...args: unknown[]) => unknown): this;
    mockClear(): this;
    mockReset(): this;
    toHaveBeenCalledTimes(n: number): void;
    toHaveBeenCalledWith(...args: unknown[]): void;
  }

  interface Matchers {
    toBe(expected: unknown): void;
    toEqual(expected: unknown): void;
    toMatchObject(expected: object): void;
    toBeInTheDocument(): void;
    toHaveAttribute(attr: string, value?: string): void;
    toHaveStyle(style: Record<string, unknown>): void;
    toHaveTextContent(text: string | RegExp): void;
    toBeNull(): void;
    toBeTruthy(): void;
    toBeFalsy(): void;
    toMatch(pattern: string | RegExp): void;
    toThrow(pattern?: string | RegExp): void;
    toHaveBeenCalledTimes(n: number): void;
    toHaveBeenCalledWith(...args: unknown[]): void;
    not: Matchers;
  }
}

// ---------------------------------------------------------------------------
// @testing-library/react
// ---------------------------------------------------------------------------
declare module '@testing-library/react' {
  import type React from 'react';

  interface RenderResult {
    container: HTMLElement;
    baseElement: HTMLElement;
    debug(): void;
    unmount(): void;
    rerender(ui: React.ReactElement): void;
  }

  function render(ui: React.ReactElement): RenderResult;

  function waitFor<T>(
    callback: () => T | Promise<T>,
    options?: { timeout?: number },
  ): Promise<T>;

  function act(callback: () => void | Promise<void>): Promise<void>;

  interface RenderHookResult<TResult> {
    result: { current: TResult };
    rerender(): void;
    unmount(): void;
  }

  function renderHook<TResult>(
    renderCallback: () => TResult,
  ): RenderHookResult<TResult>;

  const screen: {
    getByText(text: string | RegExp): HTMLElement;
    getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement;
    getByLabelText(label: string | RegExp): HTMLElement;
    queryByText(text: string | RegExp): HTMLElement | null;
    queryByRole(role: string): HTMLElement | null;
    findByText(text: string | RegExp): Promise<HTMLElement>;
  };

  function fireEvent(element: HTMLElement, event: Event): void;
  namespace fireEvent {
    function click(element: HTMLElement): void;
    function change(element: HTMLElement, event: { target: Partial<HTMLInputElement> }): void;
    function keyDown(element: Document | HTMLElement, event: { key: string }): void;
  }
}
