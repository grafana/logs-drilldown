import { reportInteraction } from '@grafana/runtime';

import pluginJson from 'plugin.json';

// Helper function to create a unique interaction name for analytics
const createInteractionName = (page: UserEventPagesType, action: string) => {
  return `${pluginJson.id.replace(/-/g, '_')}_${page}_${action}`;
};

// Runs reportInteraction with a standardized interaction name
export const reportAppInteraction = (
  page: UserEventPagesType,
  action: UserEventActionType,
  properties?: Record<string, unknown>,
  once = false
) => {
  const interactionName = createInteractionName(page, action);
  if (once) {
    if (sessionStorage.getItem(interactionName)) {
      return;
    }
    sessionStorage.setItem(interactionName, '1');
  }
  reportInteraction(interactionName, properties);
};

export const USER_EVENTS_PAGES = {
  all: 'all',
  service_details: 'service_details',
  service_selection: 'service_selection',
  default_columns_config: 'default_columns_config',
  landing_page: 'landing_page',
} as const;

type UserEventPagesType = keyof typeof USER_EVENTS_PAGES;
type UserEventActionType =
  | keyof (typeof USER_EVENTS_ACTIONS)['service_selection']
  | keyof (typeof USER_EVENTS_ACTIONS)['service_details']
  | keyof (typeof USER_EVENTS_ACTIONS)['default_columns_config']
  | keyof (typeof USER_EVENTS_ACTIONS)['landing_page']
  | keyof (typeof USER_EVENTS_ACTIONS)['all'];

export const USER_EVENTS_ACTIONS = {
  [USER_EVENTS_PAGES.service_selection]: {
    add_to_filters: 'add_to_filters',
    // Toggling aggregated metrics on/off
    aggregated_metrics_toggled: 'aggregated_metrics_toggled',
    // Searching for service using search input. Props: searchQueryLength, containsLevel
    search_services_changed: 'search_services_changed',
    // Selecting service. Props: service
    service_selected: 'service_selected',
    // Adding new tab
    add_new_tab: 'add_new_tab',
    // Clicking "Go to log line" in the logs panel menu.
    go_to_log_line_clicked: 'go_to_log_line_clicked',
    // Clicking "Show similar logs" in the logs panel menu.
    show_similar_logs_clicked: 'show_similar_logs_clicked',
    // Clicking a line filter from the logs panel popover menu.
    logs_popover_line_filter: 'logs_popover_line_filter',
  },
  [USER_EVENTS_PAGES.service_details]: {
    // Selecting action view tab (logs/labels/fields/patterns). Props: newActionView, previousActionView
    action_view_changed: 'action_view_changed',
    // Clicking on "Include" button in time series panels. Used in multiple views. The view type is passed as a parameter. Props: filterType, key, isFilterDuplicate, filtersLength
    add_to_filters_in_breakdown_clicked: 'add_to_filters_in_breakdown_clicked',
    // Adding a positive or negative filter from the JSON panel
    add_to_filters_in_json_panel: 'add_to_filters_in_json_panel',
    // Setting a new root in the json panel
    change_line_format_in_json_panel: 'change_line_format_in_json_panel',
    // Changing between histogram and time series queries (only supported for panels with avg_over_time queries)
    change_viz_type: 'change_viz_type',
    // Changing between avg_over_time and count queries (only supported for int fields)
    change_query_type: 'change_query_type',
    label_in_panel_summary_clicked: 'label_in_panel_summary_clicked',
    // Changing layout type (e.g. single/grid/rows). Used in multiple views. The view type is passed as a parameter. Props: layout, view
    layout_type_changed: 'layout_type_changed',
    // Clicking on one of the levels in the Logs Volume panel
    level_in_logs_volume_clicked: 'level_in_logs_volume_clicked',
    // Changing the logs volume group-by field. Props: field, previousField
    logs_volume_aggregate_by_changed: 'logs_volume_aggregate_by_changed',
    // Switching the logs volume panel between volume and the max or min of a field. Props: view
    logs_volume_view_changed: 'logs_volume_view_changed',
    // Clear all displayed fields (show original log line)
    logs_clear_displayed_fields: 'logs_clear_displayed_fields',
    // Show default (backend) columns
    logs_show_backend_fields: 'logs_show_backend_fields',
    // Fires when logs panel query returns successfully
    logs_on_query_complete: 'logs_on_query_complete',
    // Fires when logs panel query returns an error
    logs_on_query_error: 'logs_on_query_error',
    // Filter (include, exclude) from log details
    logs_detail_filter_applied: 'logs_detail_filter_applied',
    // Popover menu filter
    logs_popover_line_filter: 'logs_popover_line_filter',
    // Toggle displayed fields
    logs_toggle_displayed_field: 'logs_toggle_displayed_field',
    // Toggling between logs/table/json view
    logs_visualization_toggle: 'logs_visualization_toggle',
    open_in_explore_clicked: 'open_in_explore_clicked',
    // Toggling the LogQL query editor. Props: enabled
    query_code_toggled: 'query_code_toggled',
    // Applying a LogQL query from the code editor.
    query_code_applied: 'query_code_applied',
    // Clicking on a pattern field in the pattern name.
    pattern_field_clicked: 'pattern_field_clicked',
    // Removing a pattern (e.g. include/exclude) from the list. Props: includePatternsLength, excludePatternsLength, type
    pattern_removed: 'pattern_removed',
    // Selecting a pattern (e.g. include/exclude) from the list. Props: includePatternsLength, excludePatternsLength, type
    pattern_selected: 'pattern_selected',
    // Changing search string in logs. Props: searchQuery
    search_string_in_logs_changed: 'search_string_in_logs_changed',
    search_string_in_variables_changed: 'search_string_in_variables_changed',
    // Clicking on "Select" button button in time series panels. Used in multiple views.The view type is passed as a parameter. Props: field, previousField, view
    select_field_in_breakdown_clicked: 'select_field_in_breakdown_clicked',
    toggle_error_panels: 'toggle_error_panels',
    // Value breakdown sort change
    value_breakdown_sort_change: 'value_breakdown_sort_change',
    // Wasm not supported
    wasm_not_supported: 'wasm_not_supported',
    // Go to explore button in embedded UI
    embedded_go_to_explore_clicked: 'embedded_go_to_explore_clicked',
    // Fires when viz is activated
    visualization_init: 'visualization_init',
    // fields rollup viz type toggle
    fields_panel_type_toggle: 'fields_panel_type_toggle',
    // labels rollup viz type toggle
    labels_panel_type_toggle: 'labels_panel_type_toggle',
    // table header buttons
    table_columns_header_button_reset_width: 'table_columns_header_button_reset_width',
    table_columns_header_button_show_labels: 'table_columns_header_button_show_labels',
    table_columns_header_button_show_text: 'table_columns_header_button_show_text',
    // table column header menu
    table_columns_header_menu_show: 'table_columns_header_menu_show',
    table_columns_header_menu_reset_width: 'table_columns_header_menu_reset_width',
    table_columns_header_menu_show_labels: 'table_columns_header_menu_show_labels',
    table_columns_header_menu_show_text: 'table_columns_header_menu_show_text',
    table_columns_header_menu_slide_left: 'table_columns_header_menu_slide_left',
    table_columns_header_menu_slide_right: 'table_columns_header_menu_slide_right',
    table_columns_header_menu_hide_column: 'table_columns_header_menu_hide_column',
    // Embedded
    embedded_init: 'embedded_init',
    embedded_error: 'embedded_error',
    // link button on click
    link_button_click: 'link_button_click',
    // Clicking "Create alert" from panel context menu
    create_alert_from_panel_clicked: 'create_alert_from_panel_clicked',
    // Clicking "Attach to incident" / "Declare incident" from panel context menu
    irm_attach_to_incident_clicked: 'irm_attach_to_incident_clicked',
    irm_declare_incident_clicked: 'irm_declare_incident_clicked',
  },
  [USER_EVENTS_PAGES.all]: {
    interval_too_long: 'interval_too_long',
    open_in_explore_menu_clicked: 'open_in_explore_menu_clicked',
    // Toggling LogQL parsers on/off from the header query options. Props: enabled
    parsers_toggled: 'parsers_toggled',
    documentation_link_clicked: 'documentation_link_clicked',
    feedback_link_clicked: 'feedback_link_clicked',
    plugin_configuration_clicked: 'plugin_configuration_clicked',
  },
  [USER_EVENTS_PAGES.default_columns_config]: {
    add_record: 'add_record',
    add_column: 'add_column',
    add_label: 'add_label',

    remove_label: 'remove_label',
    remove_column: 'remove_column',
    delete_record: 'delete_record',

    undo: 'undo',
    save: 'save',
  },
  [USER_EVENTS_PAGES.landing_page]: {
    visit: 'visit',

    add_label: 'add_label',
    add_label_and_values: 'add_label_and_values',

    create: 'create',
    update: 'update',
  },
} as const;
