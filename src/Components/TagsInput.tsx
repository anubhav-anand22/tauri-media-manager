import { Accessor, createSignal, For, JSX, Setter } from "solid-js";
import { TextField, Chip, Fade, Grow } from "@suid/material";
import { TextFieldProps } from "@suid/material/TextField";
import { HiSolidXMark } from "solid-icons/hi";

type TagsInputProps = {
  textFieldProps?: TextFieldProps;
  chips: Accessor<string[]>;
  setChips: Setter<string[]>;
  chipInpGap?: string;
  chipGap?: string;
  onEnter?: () => void | any;
  outerDivStyle?: JSX.CSSProperties;
  chipCropSize?: number;
};

export function TagsInput(props: TagsInputProps) {
  const [txt, setTxt] = createSignal("");
  const [showAll, setShowAll] = createSignal(false);
  let isHandlingChip = false;

  const chipHandler = (ev: KeyboardEvent) => {
    if (isHandlingChip) return setTxt("");
    isHandlingChip = true;
    console.log(ev.key, ev.code);
    try {
      if (ev.key === ",") {
        ev.preventDefault();
        const t = txt();
        if (t.length === 0) return setTxt("");
        const newChipTxt = t.replace(",", "").trim();
        if (!props.chips().includes(newChipTxt))
          props.setChips((p) => [newChipTxt, ...p]);
        setTxt("");
      } else if (ev.key === "Backspace" && txt().length === 0) {
        props.setChips((p) => p.slice(0, Math.max(0, p.length - 1)));
      } else if (ev.key === "Enter") {
        if (props.onEnter) props.onEnter();
      }
    } catch (e) {
      console.log(e);
    } finally {
      isHandlingChip = false;
    }
  };

  return (
    <div style={props.outerDivStyle}>
      <div
        style={{
          display: "flex",
          "flex-direction": "column",
          gap: props.chipInpGap || "0.6rem",
        }}
      >
        <TextField
          variant="filled"
          {...props.textFieldProps}
          value={txt()}
          onChange={(e) => setTxt(e.currentTarget.value)}
          onKeyDown={chipHandler}
          InputProps={{
            endAdornment:
              txt().length > 0 ? (
                <HiSolidXMark
                  onClick={() => setTxt("")}
                  style={{ cursor: "pointer" }}
                />
              ) : null,
          }}
        />

        {props.chips().length > 0 ? (
          <div
            style={{
              display: "flex",
              gap: props.chipGap || "0.4rem",
              "flex-wrap": "wrap",
            }}
          >
            <For
              each={props
                .chips()
                .slice(
                  0,
                  showAll() ? props.chips().length : props.chipCropSize || 5,
                )}
            >
              {(item, i) => (
                <Chip
                  size="small"
                  label={item}
                  variant="outlined"
                  onDelete={() =>
                    props.setChips((p) => [
                      ...p.slice(0, i()),
                      ...p.slice(i() + 1),
                    ])
                  }
                />
              )}
            </For>
            {props.chips().length > (props.chipCropSize || 5) ? (
              <Chip
                label={showAll() ? "Hide" : "Show all"}
                size="small"
                onClick={() => setShowAll((p) => !p)}
              />
            ) : null}
            <Chip
              label="Remove all"
              size="small"
              onClick={() => props.setChips([])}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
