import { expect, screen, userEvent, waitFor, within } from 'storybook/test';

import captionsUrl from '../../stories/assets/captions.vtt?url';
import videoSample from '../../stories/assets/video-sample.mp4?url';
import { Video } from './video';

import type { Meta, StoryObj } from '@storybook/react-vite';

const poster =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><rect width="1280" height="720" fill="#1d2329"/><text x="640" y="372" font-family="sans-serif" font-size="56" fill="#e6e9ec" text-anchor="middle">Installing the design system</text></svg>',
  );

// A distinct URL per rendition, so choosing one really reloads the media.
const renditions = [
  { src: `${videoSample}?rendition=1080`, height: 1080 },
  { src: `${videoSample}?rendition=720`, height: 720 },
];

const chapters = [
  { startTime: 0, title: 'Introduction' },
  { startTime: 2, title: 'Installing' },
];

const captionTrack = {
  src: captionsUrl,
  label: 'English',
  language: 'en',
};

const meta = {
  title: 'Components/Video',
  component: Video,
  tags: ['autodocs'],
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component:
          'A 16:9 player built on Video.js 10, with a control bar drawn from the design tokens: play/pause, volume, time, a chapter-segmented timeline, a chapter menu, captions, a settings menu holding quality, speed and the caption language, picture-in-picture and fullscreen. Auto starts on the file the viewport and connection can use, the chapters become segments on the timeline and a scrollable menu in the control bar, and a caption descriptor becomes a selectable WebVTT track. Deep-import the component; it needs no Video.js stylesheet.',
      },
    },
  },
  argTypes: {
    title: { control: 'text', table: { category: 'Content' } },
    poster: { control: 'text', table: { category: 'Content' } },
    renditions: {
      control: false,
      description: 'One encoded file per quality, named by its height.',
      table: { category: 'Content' },
    },
    chapters: {
      control: false,
      description: 'Named time ranges, drawn as timeline segments and a chapter menu.',
      table: { category: 'Content' },
    },
    captionTrack: {
      control: false,
      description: 'The WebVTT track a reader can turn on.',
      table: { category: 'Content' },
    },
    className: { control: false, table: { category: 'Styling' } },
  },
  args: {
    title: 'Installing the design system',
    renditions,
    poster,
    chapters,
    captionTrack,
  },
} satisfies Meta<typeof Video>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  // The one composition Chromatic snapshots for this component.
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <div className="w-[42rem]">
      <Video {...args} />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const video = canvasElement.querySelector('video') as HTMLVideoElement;

    await waitFor(() =>
      expect(video.readyState).toBeGreaterThanOrEqual(HTMLMediaElement.HAVE_METADATA),
    );

    // The cues come from `stories/assets/captions.vtt`; a missing file leaves the
    // track showing with no text and no error anywhere.
    const captions = Array.from(video.textTracks).find((track) => track.kind === 'captions');
    await waitFor(() => expect(captions?.cues).toHaveLength(4));

    for (const label of [
      'Play',
      'Mute',
      'Disable captions',
      'Enter fullscreen',
      'Enter picture-in-picture',
    ]) {
      const control = canvasElement.querySelector(`button[aria-label="${label}"]`);
      expect(control).not.toBeNull();
      expect(control).toHaveAttribute('title', label);
    }

    // Two chapters in a four-second file: one segment each, once metadata loads.
    await waitFor(() =>
      expect(canvasElement.querySelectorAll('[data-slot="video-chapter"]')).toHaveLength(2),
    );

    await userEvent.click(canvas.getByRole('button', { name: 'Chapters' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: /Installing/ }));
    await waitFor(() => expect(video.currentTime).toBeGreaterThanOrEqual(2));

    await userEvent.click(canvas.getByRole('button', { name: 'Settings' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: /quality/i }));
    await userEvent.click(await screen.findByRole('menuitemradio', { name: '720p' }));

    await waitFor(() => expect(video.getAttribute('src')).toContain('rendition=720'));

    // Speed and the caption language share the same settings menu.
    await userEvent.click(canvas.getByRole('button', { name: 'Settings' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: /speed/i }));
    await userEvent.click(await screen.findByRole('menuitemradio', { name: /1\.5/ }));

    await waitFor(() => expect(video.playbackRate).toBe(1.5));

    await userEvent.click(canvas.getByRole('button', { name: 'Settings' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: /captions/i }));
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'Off' }));

    await waitFor(() => expect(captions?.mode).toBe('disabled'));

    await userEvent.click(canvas.getByRole('button', { name: 'Settings' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: /captions/i }));
    await userEvent.click(await screen.findByRole('menuitemradio', { name: 'English' }));

    await waitFor(() => expect(captions?.mode).toBe('showing'));
  },
};

/** A single rendition has no quality choice, but speed and captions remain. */
export const SingleRendition: Story = {
  args: { renditions: [{ src: videoSample, height: 720 }] },
  render: Default.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Chapters' }));
    expect(await screen.findByRole('menuitem', { name: /Introduction/ })).toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Chapters' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Settings' }));

    const settings = within(await screen.findByRole('menu'));
    expect(settings.queryByRole('menuitem', { name: /quality/i })).toBeNull();
    expect(settings.getByRole('menuitem', { name: /speed/i })).toBeInTheDocument();
  },
};

/** Without chapters the player keeps its timeline and drops the chapter button. */
export const WithoutChapters: Story = {
  args: { chapters: undefined },
  render: Default.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await canvas.findByRole('button', { name: 'Settings' });
    expect(canvas.queryByRole('button', { name: 'Chapters' })).toBeNull();
  },
};

// The sample runs 30 s, so one chapter per second keeps every row inside the media.
const manyChapters = Array.from({ length: 24 }, (_, index) => ({
  startTime: index,
  title: `Chapter ${index + 1}`,
}));

/** A long chapter list scrolls inside the popup instead of growing it. */
export const ManyChapters: Story = {
  args: { chapters: manyChapters },
  render: Default.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const video = canvasElement.querySelector('video') as HTMLVideoElement;

    await waitFor(() =>
      expect(video.readyState).toBeGreaterThanOrEqual(HTMLMediaElement.HAVE_METADATA),
    );

    await userEvent.click(canvas.getByRole('button', { name: 'Chapters' }));

    const menu = await screen.findByRole('menu', { name: 'Chapters' });
    expect(within(menu).getAllByRole('menuitem')).toHaveLength(manyChapters.length);
    expect(menu.scrollHeight).toBeGreaterThan(menu.clientHeight);

    await userEvent.click(within(menu).getByRole('menuitem', { name: /Chapter 20/ }));
    await waitFor(() => expect(video.currentTime).toBeGreaterThanOrEqual(19));
  },
};

/** Without a caption descriptor the bar draws no captions button. */
export const WithoutCaptions: Story = {
  args: { captionTrack: undefined },
  render: Default.render,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);

    await canvas.findByRole('button', { name: 'Settings' });
    expect(canvasElement.querySelector('button[aria-label$="captions"]')).toBeNull();

    await userEvent.click(canvas.getByRole('button', { name: 'Settings' }));
    const settings = within(await screen.findByRole('menu'));
    expect(settings.queryByRole('menuitem', { name: /captions/i })).toBeNull();
  },
};
