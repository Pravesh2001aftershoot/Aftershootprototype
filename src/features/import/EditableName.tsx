import { Box, ButtonBase } from '@mui/material';
import { useState } from 'react';
import { Icon, TextField, space, t, textStyle, type TextStyleName } from '../../design-system';

export interface EditableNameProps {
  value: string;
  onChange: (v: string) => void;
  readOnly?: boolean;
  /** Start in editing mode (New Album opens focused). */
  startEditing?: boolean;
  placeholder?: string;
  emptyLabel?: string;
  maxLength?: number;
  /** Max width of the plain-text state before truncating. */
  maxWidth?: number | string;
  inputWidth?: number | string;
  variant?: TextStyleName;
}

/** Album name shown as text with a pencil; click to edit in place, Enter or blur to finish. */
export function EditableName({
  value, onChange, readOnly, startEditing, placeholder = 'Enter Album Name', emptyLabel = 'Untitled Album', maxLength, maxWidth = 300, inputWidth = 300, variant = 'heading-16sb',
}: EditableNameProps) {
  const [editing, setEditing] = useState(!!startEditing && !readOnly);
  if (editing) {
    return (
      <Box sx={{ width: inputWidth, maxWidth: '100%' }}>
        <TextField
          appearance="underlined"
          autoFocus
          fullWidth
          size={32}
          value={value}
          placeholder={placeholder}
          inputProps={{ maxLength, 'aria-label': 'Album name' }}
          onChange={(e) => onChange(e.target.value)}
          onBlur={() => setEditing(false)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') setEditing(false);
          }}
        />
      </Box>
    );
  }
  const label = value.trim() || emptyLabel;
  if (readOnly) {
    return <Box sx={{ ...textStyle(variant), color: t('ui-type-0'), maxWidth, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</Box>;
  }
  return (
    <ButtonBase
      onClick={() => setEditing(true)}
      aria-label={`Rename ${label}`}
      sx={{ gap: space(6), color: t('ui-type-0'), ...textStyle(variant), maxWidth, minWidth: 0, '& .pencil': { color: t('ui-type-3') }, '&:hover .pencil': { color: t('ui-type-1') } }}
    >
      <Box component="span" sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}>{label}</Box>
      <span className="pencil" style={{ display: 'inline-flex' }}><Icon name="pencil-simple" size="m" /></span>
    </ButtonBase>
  );
}
