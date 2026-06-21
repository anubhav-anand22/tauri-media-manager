import { invoke } from "@tauri-apps/api/core";

export async function invokeTyped<T extends keyof TauriCommands>(
  command: T,
  args: TauriCommands[T]["args"],
): Promise<TauriCommands[T]["result"]> {
  return invoke(command, args);
}
