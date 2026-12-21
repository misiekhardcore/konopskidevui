'use client';

import { cn } from 'cn';
import {
  FileIcon,
  MicAudioLinesIcon,
  MicIcon,
  PaperclipIcon,
  SendIcon,
  SquareIcon,
  Volume2Icon,
  VolumeXIcon,
  XIcon,
} from 'lucide-react';
import * as React from 'react';

import { fill } from '../../lib/fill-template';
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from '../ui/attachment';
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from '../ui/input-group';

/** The chat status the composer reads: busy is `submitted` or `streaming`. */
export type PromptInputStatus = 'ready' | 'submitted' | 'streaming' | 'error';

/** Every user-facing string, so the composer can be translated without a fork. */
export type PromptInputLabels = {
  /** The textarea's accessible name. */
  message: string;
  /** The submit control's accessible name. */
  send: string;
  /** The send control's accessible name while busy in queue mode. */
  queue: string;
  /** The stop control's accessible name, shown while busy. */
  stop: string;
  /** The attach control's accessible name. */
  attach: string;
  /** The attachment row's accessible name. */
  attachments: string;
  /** An attachment's remove action; `{name}` is where the file's name goes. */
  remove: string;
  /** The microphone's accessible name while dictation is idle. */
  voice: string;
  /** The microphone's accessible name while dictation is listening. */
  stopVoice: string;
  /** The speaker's accessible name while responses are not read automatically. */
  read: string;
  /** The speaker's accessible name while responses are read automatically. */
  stopReading: string;
};

const DEFAULT_LABELS: PromptInputLabels = {
  message: 'Message',
  send: 'Send message',
  queue: 'Queue prompt',
  stop: 'Stop generating',
  attach: 'Attach files',
  attachments: 'Attachments',
  remove: 'Remove {name}',
  voice: 'Start voice input',
  stopVoice: 'Stop voice input',
  read: 'Read responses aloud',
  stopReading: 'Stop reading responses aloud',
};

/**
 * What the app receives on submit: plain text and the files as a `FileList`,
 * matching the `files` that AI SDK's `sendMessage({ text, files })` takes.
 */
export type PromptInputSubmission = {
  text: string;
  files: FileList;
};

/** The chosen files as the `FileList` a file input or `sendMessage` expects. */
function fileListOf(files: File[]): FileList {
  if (files.length === 0 && typeof DataTransfer === 'function') {
    return new DataTransfer().files;
  }

  if (typeof DataTransfer === 'function') {
    const transfer = new DataTransfer();

    for (const file of files) transfer.items.add(file);

    return transfer.files;
  }

  // Environments without DataTransfer (jsdom in unit tests) cannot build a
  // native FileList; the array still carries the same files for assertions.
  return files as unknown as FileList;
}

/** How tall the textarea may grow before it scrolls, in pixels. */
const DEFAULT_MAX_HEIGHT = 200;

/** One chosen file and the object URL its preview reads. */
type PromptAttachment = {
  id: string;
  file: File;
  url: string;
};

const SIZE_UNITS = ['B', 'KB', 'MB', 'GB'] as const;

/** A file's size in the unit a reader expects, never a raw byte count. */
function formatFileSize(bytes: number): string {
  let value = bytes;
  let unit = 0;

  while (value >= 1024 && unit < SIZE_UNITS.length - 1) {
    value /= 1024;
    unit += 1;
  }

  return `${unit === 0 ? value : Math.round(value * 10) / 10} ${SIZE_UNITS[unit]}`;
}

/** `text/plain · 2.4 KB`, so two files of the same name still read differently. */
function describeFile(file: File): string {
  return `${file.type || 'File'} · ${formatFileSize(file.size)}`;
}

export type PromptInputProps = Omit<React.ComponentProps<'div'>, 'onSubmit' | 'children'> & {
  /** The draft, controlled by the app. */
  value: string;
  /** Called with the whole next draft on every edit. */
  onValueChange: (value: string) => void;
  /** A ref to the textarea, for a composer that reads its selection or restores its caret. */
  textareaRef?: React.Ref<HTMLTextAreaElement>;
  /**
   * Called on Enter or the send control, with the trimmed text and the files.
   * The composer submits no form of its own, so the app is free to hand this
   * straight to a server action, or to wrap the composer in its own form.
   */
  onSubmit: (submission: PromptInputSubmission) => void;
  /** Called by the stop control, which replaces send while streaming unless queue mode is on. */
  onStop?: () => void;
  /** The chat status; `streaming` changes the controls, and queue mode adds `submitted`. */
  status?: PromptInputStatus;
  /**
   * Keep send beside stop while `submitted` or `streaming`, so a prompt can be
   * queued. The app owns the queue; the composer only calls `onSubmit`.
   */
  queue?: boolean;
  /** The height the textarea grows to before it scrolls. */
  maxHeight?: number;
  /**
   * Show the microphone. The composer never records anything: the app does the
   * recording and hands the text back through `onValueChange`, so dictation is
   * as free a choice as the model behind it.
   */
  voiceInput?: boolean;
  /** Whether dictation is running. Controlled by the app, like the draft. */
  listening?: boolean;
  /**
   * Called with the next dictation state when the microphone is pressed. The
   * app starts or stops its own recorder from it and appends whatever it
   * transcribes through `onValueChange`.
   */
  onListeningChange?: (listening: boolean) => void;
  /** Whether responses are read aloud automatically. Controlled by the app, like the draft. */
  readAloud?: boolean;
  /**
   * Called with the next auto-read setting when the speaker is pressed. Providing
   * it renders the speaker; speaking the responses is the app's job, because only
   * the app has them.
   */
  onReadAloudChange?: (readAloud: boolean) => void;
  /**
   * A line shown under the composer, linked to the textarea and microphone
   * through `aria-describedby`. The app supplies the text, for example the
   * reason voice input is unavailable or a dictation error.
   */
  hint?: string;
  /** Whether to allow file attachments. */
  allowAttachments?: boolean;
  /** Override the strings shown, one at a time. */
  labels?: Partial<PromptInputLabels>;
};

/**
 * A chat composer built on the input group: the draft is the app's state, Enter
 * submits it and Shift+Enter inserts a newline, and the send control becomes
 * stop while the answer streams. Opt-in `queue` mode keeps send beside stop
 * while `submitted` or `streaming`, so the app can queue a prompt through
 * `onSubmit`. Files chosen from the picker or pasted into the textarea sit in
 * the input group as attachments and are handed back as browser files, so the
 * app — not this component — decides how they become SDK file parts. Opt-in
 * speech controls add a microphone that toggles the app's own dictation through
 * `listening`, and a speaker that toggles whether the app reads its responses
 * aloud; the composer records and speaks nothing itself. While listening, the
 * textarea is read-only, and an optional `hint` renders under the field,
 * linked to the textarea and microphone through `aria-describedby`. It renders
 * a plain container rather than a `<form>`, so it can sit inside the app's own
 * form and submit through `onSubmit`, never through a native form submission.
 * The textarea grows with its content up to a limit and then scrolls.
 */
function PromptInput({
  value,
  onValueChange,
  textareaRef,
  onSubmit,
  onStop,
  status = 'ready',
  queue = false,
  maxHeight = DEFAULT_MAX_HEIGHT,
  voiceInput = false,
  listening: listeningProp,
  onListeningChange,
  readAloud = false,
  onReadAloudChange,
  allowAttachments = true,
  hint,
  labels,
  className,
  ...props
}: PromptInputProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const inputId = React.useId();
  const hintId = `${inputId}-hint`;
  const describedBy = hint ? hintId : undefined;
  const pickerRef = React.useRef<HTMLInputElement>(null);
  const nextId = React.useRef(0);
  const createdUrls = React.useRef(new Set<string>());
  const [attachments, setAttachments] = React.useState<PromptAttachment[]>([]);
  const [selfListening, setSelfListening] = React.useState(false);

  // Dictation is controlled when the app passes `listening` and self-managed
  // otherwise, so a composer without an app recorder still shows its state.
  const listening = listeningProp ?? selfListening;
  const streaming = status === 'streaming';
  const busy = status === 'submitted' || status === 'streaming';
  const queueing = queue && busy;
  const canSubmit = (queue || !streaming) && value.trim().length > 0;

  // Every object URL the composer ever created is revoked when it unmounts,
  // including one whose attachment is still on screen at that moment.
  React.useEffect(() => {
    const urls = createdUrls.current;

    return () => {
      for (const url of urls) URL.revokeObjectURL(url);
      urls.clear();
    };
  }, []);

  function revoke(url: string) {
    if (!url) return;

    URL.revokeObjectURL(url);
    createdUrls.current.delete(url);
  }

  function addFiles(files: File[]) {
    if (files.length === 0) return;

    setAttachments((current) => [
      ...current,
      ...files.map((file) => {
        const url = typeof URL.createObjectURL === 'function' ? URL.createObjectURL(file) : '';

        if (url) createdUrls.current.add(url);

        return { id: `prompt-input-${inputId}-${nextId.current++}`, file, url };
      }),
    ]);
  }

  function removeAttachment(id: string) {
    const removed = attachments.find((attachment) => attachment.id === id);

    if (removed) revoke(removed.url);

    setAttachments((current) => current.filter((attachment) => attachment.id !== id));
  }

  function clearAttachments() {
    for (const attachment of attachments) revoke(attachment.url);

    setAttachments([]);
  }

  // Recording belongs to the app: the composer only says which way the toggle
  // should go, and the app decides whether it can record at all by showing it.
  function requestListening(next: boolean) {
    if (listeningProp === undefined) setSelfListening(next);

    onListeningChange?.(next);
  }

  function submit() {
    if (!canSubmit) return;

    onSubmit({
      text: value.trim(),
      files: fileListOf(attachments.map(({ file }) => file)),
    });
    clearAttachments();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Enter submits; Shift+Enter is the textarea's own newline. A key press
    // that is still composing (an IME candidate) belongs to the IME, not to us.
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;

    event.preventDefault();
    submit();
  }

  function handlePaste(event: React.ClipboardEvent<HTMLTextAreaElement>) {
    const files = [...(event.clipboardData?.files ?? [])];

    if (files.length === 0) return;

    event.preventDefault();
    addFiles(files);
  }

  const inputVoiceLabel = listening ? text.stopVoice : text.voice;
  const inputReadLabel = readAloud ? text.stopReading : text.read;
  const inputSendLabel = queueing ? text.queue : text.send;
  return (
    <div
      data-slot="prompt-input"
      data-status={status}
      className={cn('flex w-full min-w-0 flex-col gap-2', className)}
      {...props}
    >
      <InputGroup>
        {attachments.length > 0 && (
          <InputGroupAddon align="block-start" className="flex-wrap">
            <AttachmentGroup role="group" aria-label={text.attachments}>
              {attachments.map(({ id, file, url }) => {
                const isImage = file.type.startsWith('image/');

                return (
                  <Attachment key={id} size="sm">
                    <AttachmentMedia variant={isImage ? 'image' : 'icon'}>
                      {isImage ? <img src={url} alt="" /> : <FileIcon aria-hidden="true" />}
                    </AttachmentMedia>
                    <AttachmentContent>
                      <AttachmentTitle>{file.name}</AttachmentTitle>
                      <AttachmentDescription>{describeFile(file)}</AttachmentDescription>
                    </AttachmentContent>
                    <AttachmentActions>
                      <AttachmentAction
                        aria-label={fill(text.remove, { name: file.name })}
                        onClick={() => removeAttachment(id)}
                      >
                        <XIcon aria-hidden="true" />
                      </AttachmentAction>
                    </AttachmentActions>
                  </Attachment>
                );
              })}
            </AttachmentGroup>
          </InputGroupAddon>
        )}

        <label htmlFor={inputId} className="sr-only">
          {text.message}
        </label>
        <InputGroupTextarea
          ref={textareaRef}
          id={inputId}
          autoHeight
          value={value}
          readOnly={listening}
          aria-describedby={describedBy}
          onChange={(event) => onValueChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          style={{ maxHeight }}
          className="min-h-20 overflow-y-auto"
        />

        <InputGroupAddon align="block-end" className="flex-wrap gap-2">
          <div className="flex items-center gap-1">
            {!!allowAttachments && (
              <>
                <input
                  ref={pickerRef}
                  type="file"
                  multiple
                  tabIndex={-1}
                  aria-label={text.attach}
                  className="sr-only"
                  onChange={(event) => {
                    addFiles([...(event.target.files ?? [])]);
                    // The same file can be picked again after it was removed.
                    event.target.value = '';
                  }}
                />
                <InputGroupButton
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  data-slot="prompt-input-attach"
                  aria-label={text.attach}
                  onClick={() => pickerRef.current?.click()}
                >
                  <PaperclipIcon aria-hidden="true" />
                </InputGroupButton>
              </>
            )}
            {!!voiceInput && (
              <InputGroupButton
                type="button"
                variant="ghost"
                size="icon-sm"
                data-slot="prompt-input-voice"
                aria-label={inputVoiceLabel}
                aria-pressed={listening}
                aria-describedby={describedBy}
                onClick={() => requestListening(!listening)}
              >
                {listening ? (
                  <MicAudioLinesIcon aria-hidden="true" />
                ) : (
                  <MicIcon aria-hidden="true" />
                )}
              </InputGroupButton>
            )}
            {!!onReadAloudChange && (
              <InputGroupButton
                type="button"
                variant="ghost"
                size="icon-sm"
                data-slot="prompt-input-read"
                aria-label={inputReadLabel}
                aria-pressed={readAloud}
                onClick={() => onReadAloudChange(!readAloud)}
              >
                {readAloud ? (
                  <Volume2Icon aria-hidden="true" />
                ) : (
                  <VolumeXIcon aria-hidden="true" />
                )}
              </InputGroupButton>
            )}
          </div>

          <div className="ml-auto flex items-center gap-1">
            {!!(streaming || queueing) && (
              <InputGroupButton
                type="button"
                variant="destructive"
                size="icon-sm"
                data-slot="prompt-input-stop"
                aria-label={text.stop}
                onClick={onStop}
              >
                <SquareIcon aria-hidden="true" />
              </InputGroupButton>
            )}
            {!!(!streaming || queueing) && (
              <InputGroupButton
                type="button"
                size="icon-sm"
                data-slot="prompt-input-send"
                aria-label={inputSendLabel}
                onClick={submit}
                disabled={!canSubmit}
              >
                <SendIcon aria-hidden="true" />
              </InputGroupButton>
            )}
          </div>
        </InputGroupAddon>
      </InputGroup>

      {!!hint && (
        <p id={hintId} data-slot="prompt-input-hint" className="text-sm text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

export { PromptInput };
