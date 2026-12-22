import { describe, it, expect } from "vitest";
import { deepCopyMessage } from "../src/utils/deepCopyMessage";
import {
  createEditUserBranch,
  createRetryAssistantBranch,
} from "../src/context/stores/conversationsHelpers";
import { createMessagePair } from "../src/components/chat/sendStreamHelpers";
import type { Attachment, Conversation, Message } from "../src/types/chat";

const attachment: Attachment = { id: "a1", name: "note.txt", size: 4, type: "text/plain", url: "blob:x" };

function makeConversation(messages: Message[]): Conversation {
  return { id: "c1", title: "t", messages, createdAt: 0, updatedAt: 0 };
}

describe("deepCopyMessage", () => {
  it("clones nested data so copy and source mutate independently", () => {
    const source = { attachments: [attachment], meta: { tags: ["x"] } };
    const copy = deepCopyMessage(source);

    expect(copy).toEqual(source);
    expect(copy).not.toBe(source);
    expect(copy.attachments).not.toBe(source.attachments);

    copy.attachments[0].name = "changed";
    copy.meta.tags.push("y");

    expect(source.attachments[0].name).toBe("note.txt");
    expect(source.meta.tags).toEqual(["x"]);
  });

  it("passes through undefined and primitives", () => {
    expect(deepCopyMessage(undefined)).toBeUndefined();
    expect(deepCopyMessage(7)).toBe(7);
    expect(deepCopyMessage("s")).toBe("s");
  });
});

describe("branch helpers keep store state independent", () => {
  it("createEditUserBranch gives the new user message its own attachment list", () => {
    const targetMsg: Message = {
      id: "m1",
      role: "user",
      content: "old",
      attachments: [attachment],
      createdAt: 1,
    };
    const result = createEditUserBranch([makeConversation([targetMsg])], "c1", "m1", "new");

    expect(result).not.toBeNull();
    expect(result!.newUserMsg.attachments).toEqual(targetMsg.attachments);
    expect(result!.newUserMsg.attachments).not.toBe(targetMsg.attachments);

    result!.newUserMsg.attachments![0].name = "changed";
    expect(targetMsg.attachments![0].name).toBe("note.txt");
  });

  it("createRetryAssistantBranch returns a parent copy that is safe to mutate", () => {
    const parentUser: Message = { id: "p1", role: "user", content: "hi", createdAt: 1 };
    const assistant: Message = { id: "a1", parentId: "p1", role: "assistant", content: "x", createdAt: 2 };
    const result = createRetryAssistantBranch([makeConversation([parentUser, assistant])], "c1", "a1");

    expect(result).not.toBeNull();
    expect(result!.parentUserMsg).not.toBe(parentUser);

    result!.parentUserMsg.content = "mutated";
    expect(parentUser.content).toBe("hi");
  });

  it("createMessagePair copies composer attachments instead of sharing the array", () => {
    const composer: Attachment[] = [attachment];
    const { userMsg } = createMessagePair("hi", composer, false, false);

    expect(userMsg.attachments).not.toBe(composer);

    userMsg.attachments![0].name = "changed";
    expect(composer[0].name).toBe("note.txt");
  });
});
