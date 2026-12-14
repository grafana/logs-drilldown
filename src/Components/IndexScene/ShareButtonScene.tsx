import React from 'react';

import { t, Trans } from '@grafana/i18n';
import {
  SceneComponentProps,
  sceneGraph,
  SceneObjectBase,
  SceneObjectState,
  SceneTimeRangeLike,
} from '@grafana/scenes';
import { ButtonGroup, Dropdown, IconName, Menu, MenuGroup, ToolbarButton } from '@grafana/ui';

import { constructAbsoluteUrl } from 'services/links';
import { testIds } from 'services/testIds';
import { copyText, generateLink } from 'services/text';

interface LinkMenuItemData {
  getUrl: () => string | undefined;
  icon: IconName;
  key: string;
  label: string;
}

interface LinkGroupData {
  items: LinkMenuItemData[];
  key: string;
  label: string;
}

export interface ShareButtonSceneState extends SceneObjectState {
  /**
   * Reference to $timeRange
   */
  getSceneTimeRange?: () => SceneTimeRangeLike;
  isOpen: boolean;
  lastSelected: LinkMenuItemData;
}

export class ShareButtonScene extends SceneObjectBase<ShareButtonSceneState> {
  constructor(state: Partial<ShareButtonSceneState>) {
    super({
      isOpen: false,
      lastSelected: {
        getUrl: () => undefined,
        icon: 'share-alt',
        key: 'copy-link',
        label: t('components.index-scene.share-button-scene.menu-options.label.copy-url', 'Copy URL'),
      },
      ...state,
    });
  }

  public setIsOpen(isOpen: boolean) {
    this.setState({ isOpen });
  }

  public onCopyLink(url?: string) {
    copyText(url !== undefined ? generateLink(url) : global.location.href);
  }

  static MenuActions = ({ model }: SceneComponentProps<ShareButtonScene>) => {
    const menuOptions: LinkGroupData[] = [
      {
        items: [
          {
            getUrl: () => undefined,
            icon: 'link',
            key: 'copy-link',
            label: t('components.index-scene.share-button-scene.menu-options.label.copy-url', 'Copy URL'),
          },
        ],
        key: 'normal',
        label: t('components.index-scene.share-button-scene.menu-options.label.normal-url-links', 'Normal URL links'),
      },
      {
        items: [
          {
            getUrl: () => {
              return constructAbsoluteUrl(
                model.state.getSceneTimeRange !== undefined
                  ? model.state.getSceneTimeRange()
                  : sceneGraph.getTimeRange(model)
              );
            },
            icon: 'clock-nine',
            key: 'copy-link-abs-time',
            label: t(
              'components.index-scene.share-button-scene.menu-options.label.copy-absolute-url',
              'Copy absolute URL'
            ),
          },
        ],
        key: 'timesync',
        label: t(
          'components.index-scene.share-button-scene.menu-options.label.timesync-links-share-range-intact',
          'Time-sync URL links (share with time range intact)'
        ),
      },
    ];

    return (
      <Menu>
        {menuOptions.map((groupOption) => {
          return (
            <MenuGroup key={groupOption.key} label={groupOption.label}>
              {groupOption.items.map((option) => {
                return (
                  <Menu.Item
                    key={option.key}
                    label={option.label}
                    icon={option.icon}
                    onClick={() => {
                      const url = option.getUrl();
                      model.onCopyLink(url);
                      model.setState({
                        lastSelected: option,
                      });
                    }}
                  />
                );
              })}
            </MenuGroup>
          );
        })}
      </Menu>
    );
  };

  static Component = ({ model }: SceneComponentProps<ShareButtonScene>) => {
    const { isOpen, lastSelected } = model.useState();

    return (
      <ButtonGroup>
        <ToolbarButton
          data-testid={testIds.exploreServiceDetails.copyUrl}
          tooltip={lastSelected.label}
          icon={lastSelected.icon}
          variant={'canvas'}
          narrow={true}
          onClick={() => {
            const url = lastSelected.getUrl();
            model.onCopyLink(url);
          }}
          aria-label={lastSelected.label}
        >
          <span>
            <Trans i18nKey="components.index-scene.share-button-scene.share">Share</Trans>
          </span>
        </ToolbarButton>
        <Dropdown
          overlay={<ShareButtonScene.MenuActions model={model} />}
          placement="bottom-end"
          onVisibleChange={model.setIsOpen.bind(model)}
        >
          <ToolbarButton
            narrow={true}
            variant={'canvas'}
            isOpen={isOpen}
            aria-label={t(
              'components.index-scene.share-button-scene.aria-label-open-copy-link-options',
              'Open copy link options'
            )}
          />
        </Dropdown>
      </ButtonGroup>
    );
  };
}
