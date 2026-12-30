import { CreateAlbumDialog } from './CreateAlbumDialog';
import { FinderDialog } from './FinderDialog';
import { NewAlbumDialog } from './NewAlbumDialog';

/** Import dialogs, always mounted beside the screen (they can open over an album). Finder stacks on top. */
export function ImportDialogs() {
  return (
    <>
      <NewAlbumDialog />
      <CreateAlbumDialog />
      <FinderDialog />
    </>
  );
}
