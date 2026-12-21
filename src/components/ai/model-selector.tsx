import { cn } from 'cn';
import { ChevronDownIcon } from 'lucide-react';
import * as React from 'react';

import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';

/** One model the app can send a prompt to. */
export type ModelOption = {
  id: string;
  name: string;
};

/** Models grouped under the provider that serves them. */
export type ModelProvider = {
  name: string;
  models: readonly ModelOption[];
};

/** One reasoning effort the app can ask for. */
export type EffortOption = {
  id: string;
  name: string;
};

/** Every user-facing string, so the selector can be translated without a fork. */
export type ModelSelectorLabels = {
  model: string;
  effort: string;
  effortLabel: string;
};

const DEFAULT_LABELS: ModelSelectorLabels = {
  model: 'Model',
  effort: 'Effort',
  effortLabel: 'Effort',
};

export type ModelSelectorProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  providers: readonly ModelProvider[];
  /** The selected model id, controlled by the app. */
  value: string;
  onValueChange: (value: string) => void;
  /** The effort options; the effort menu only shows when these and the handler are set. */
  efforts?: readonly EffortOption[];
  /** The selected effort id. */
  effort?: string;
  onEffortChange?: (effort: string) => void;
  labels?: Partial<ModelSelectorLabels>;
};

/**
 * Two menus: one picks the model, grouped by provider, and one picks the effort.
 *
 * Both are dropdown menus with a button trigger, so keyboard and screen reader
 * users get the standard menu behaviour. The app owns both values.
 */
function ModelSelector({
  providers,
  value,
  onValueChange,
  efforts = [],
  effort,
  onEffortChange,
  labels,
  className,
  ...props
}: ModelSelectorProps) {
  const text = { ...DEFAULT_LABELS, ...labels };
  const models = providers.flatMap((provider) => provider.models);
  const currentModel = models.find((model) => model.id === value) ?? models[0];
  const currentEffort = efforts.find((item) => item.id === effort) ?? efforts[0];
  const showsEffort =
    efforts.length > 0 && onEffortChange !== undefined && currentEffort !== undefined;

  return (
    <div
      data-slot="model-selector"
      className={cn('flex flex-wrap items-center gap-2', className)}
      {...props}
    >
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            data-slot="model-selector-model"
            aria-label={`${text.model}: ${currentModel?.name ?? value}`}
          >
            {currentModel?.name ?? value}
            <ChevronDownIcon />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <DropdownMenuRadioGroup value={value} onValueChange={onValueChange}>
            {providers.map((provider, index) => (
              <React.Fragment key={provider.name}>
                {index > 0 ? <DropdownMenuSeparator /> : null}
                <DropdownMenuGroup>
                  <DropdownMenuLabel>{provider.name}</DropdownMenuLabel>
                  {provider.models.map((model) => (
                    <DropdownMenuRadioItem key={model.id} value={model.id}>
                      {model.name}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuGroup>
              </React.Fragment>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      {showsEffort && currentEffort ? (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              data-slot="model-selector-effort"
              aria-label={`${text.effort}: ${currentEffort.name}`}
            >
              <span className="text-muted-foreground">{text.effortLabel}:</span>{' '}
              {currentEffort.name}
              <ChevronDownIcon />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-36">
            <DropdownMenuGroup>
              <DropdownMenuLabel>{text.effortLabel}</DropdownMenuLabel>
              <DropdownMenuRadioGroup
                value={effort ?? currentEffort.id}
                onValueChange={onEffortChange}
              >
                {efforts.map((item) => (
                  <DropdownMenuRadioItem key={item.id} value={item.id}>
                    {item.name}
                  </DropdownMenuRadioItem>
                ))}
              </DropdownMenuRadioGroup>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}

export { ModelSelector };
