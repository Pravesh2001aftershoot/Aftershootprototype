import preview from '../../../../.storybook/preview';
import { useRef, useState } from 'react';
import { expect, screen, waitFor } from 'storybook/test';
import { Button } from '../Button/Button';
import { Menu, MenuDivider, MenuHeading, MenuItem, type MenuItemSize } from './Menu';

const meta = preview.meta({ component: Menu, args: { open: false, width: 240 } });

function Demo({ width = 240, itemSize = 'sm' }: { width?: number; itemSize?: MenuItemSize }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button ref={ref} onClick={() => setOpen(true)} suffixIcon="caret-down">Open menu</Button>
      <Menu open={open} anchorEl={ref.current} onClose={() => setOpen(false)} width={width} itemSize={itemSize} align="left">
        <MenuHeading action={<Button variant="text" size="xs">Clear</Button>}>Export to</MenuHeading>
        <MenuItem
          label="Export Image"
          icon="export"
          submenu={
            <>
              <MenuItem label="Export to Folder…" />
              <MenuItem label="Lightroom Classic" />
              <MenuItem label="Photoshop" />
            </>
          }
        />
        <MenuItem label="Flag Image" icon="flag" shortcut="D" />
        <MenuItem label="Open in Loupe View" icon="square" shortcut="L" />
        <MenuItem label="Show scores" checkable checked />
        <MenuItem label="Set as Album Cover" disabled />
        <MenuDivider />
        <MenuItem label="Delete Image" icon="trash" shortcut="⌫" negative />
      </Menu>
    </>
  );
}

export const WithSubmenuAndShortcuts = meta.story({
  render: () => <Demo />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /open menu/i }));
    const item = await screen.findByRole('menuitem', { name: /flag image/i });
    await waitFor(() => expect(item).toBeVisible());
  },
});
export const OpenAtPosition = meta.story({
  render: () => (
    <Menu open position={{ top: 80, left: 80 }} width={200}>
      <MenuItem label="Open in Fullscreen" shortcut="F" />
      <MenuItem label="Reveal in Finder" />
    </Menu>
  ),
});

/** v2 DropdownMenu `md` items: 44px rows with 14px text. */
export const MediumItems = meta.story({
  render: () => <Demo itemSize="md" width={280} />,
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: /open menu/i }));
    await waitFor(() => expect(screen.getByRole('menuitem', { name: /flag image/i })).toBeVisible());
  },
});
