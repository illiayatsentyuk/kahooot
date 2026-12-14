import type { Meta, StoryObj } from "@nuxtjs/storybook";

import PageTitle from "../app/components/PageTitle.vue";

const meta = {
  title: "Example/PageTitle",
  component: PageTitle,
} satisfies Meta<typeof PageTitle>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: "Title",
  },
};
