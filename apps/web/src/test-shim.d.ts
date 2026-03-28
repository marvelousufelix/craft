/**
 * Ambient type shim for Jest and @testing-library/react.
 *
 * Provides just enough types for the IDE and tsc to be happy before
 * `npm install` runs. Once @types/jest and @testing-library/react are
 * installed, skipLibCheck:true in tsconfig means these declarations are
 * superseded without conflict.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

declare namespace jest {
  type Mock<T = any, Y extends any[] = any[]> = {
    (...args: Y): T;
    mockResolvedValue(val: any): Mock<T, Y>;
    mockRejectedValue(val: any): Mock<T, Y>;
    mockReturnValue(val: any): Mock<T, Y>;
    mockImplementation(fn: (...args: Y) => T): Mock<T, Y>;
    mockClear(): Mock<T, Y>;
    mockReset(): Mock<T, Y>;
  };

  interface Matchers<R = void> {
    toBe(expected: any): R;
    toEqual(expected: any): R;
    toMatchObject(expected: object): R;
    toBeInTheDocument(): R;
    toHaveAttribute(attr: string, value?: string): R;
    toHaveStyle(style: Record<string, any>): R;
    toHaveTextContent(text: string | RegExp): R;
    toBeNull(): R;
    toBeTruthy(): R;
    toBeFalsy(): R;
    toMatch(pattern: string | RegExp): R;
    toThrow(pattern?: string | RegExp): R;
    toHaveBeenCalledTimes(n: number): R;
    toHaveBeenCalledWith(...args: any[]): R;
    not: Matchers<R>;
  }

  function mock(moduleName: string, factory?: () => any): void;
  function clearAllMocks(): void;
  function fn<T = any>(): Mock<T>;
  function spyOn(obj: object, method: string): Mock;
}

declare function describe(name: string, fn: () => void): void;
declare function it(name: string, fn: () => void | Promise<void>, timeout?: number): void;
declare function test(name: string, fn: () => void | Promise<void>, timeout?: number): void;
declare function beforeEach(fn: () => void | Promise<void>): void;
declare function afterEach(fn: () => void | Promise<void>): void;
declare function beforeAll(fn: () => void | Promise<void>): void;
declare function afterAll(fn: () => void | Promise<void>): void;
declare function expect(value: any): jest.Matchers;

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
    options?: { timeout?: number; interval?: number },
  ): Promise<T>;

  function act(callback: () => void | Promise<void>): Promise<void>;

  interface RenderHookResult<TResult> {
    result: { current: TResult };
    rerender(): void;
    unmount(): void;
  }

  function renderHook<TResult>(renderCallback: () => TResult): RenderHookResult<TResult>;

  const screen: {
    getByText(text: string | RegExp, options?: object): HTMLElement;
    getByRole(role: string, options?: { name?: string | RegExp }): HTMLElement;
    getByLabelText(label: string | RegExp): HTMLElement;
    queryByText(text: string | RegExp): HTMLElement | null;
    queryByRole(role: string, options?: object): HTMLElement | null;
    findByText(text: string | RegExp): Promise<HTMLElement>;
    getAllByRole(role: string): HTMLElement[];
  };

  function fireEvent(element: HTMLElement, event: Event): void;
  namespace fireEvent {
    function click(element: HTMLElement): void;
    function change(
      element: HTMLElement,
      event: { target: Partial<HTMLInputElement> },
    ): void;
    function keyDown(
      element: Document | HTMLElement,
      event: { key: string; code?: string },
    ): void;
  }
}
