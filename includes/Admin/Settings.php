<?php
namespace WeDevs\WePOS\Admin;

/**
* Admin Settings Class
*
* @package WePOS
*
* @since 1.0.0
*/
class Settings {

    /**
     * Settings constructor
     *
     * @since 1.0.0
     */
    public function __construct() {
        add_filter( 'wepos_localize_data', array( $this, 'settings_localize_data' ), 10 );
        add_action( 'wp_ajax_wepos_get_setting_values', array( $this, 'get_settings_value' ), 10 );
        add_action( 'wp_ajax_wepos_save_settings', array( $this, 'save_settings_value' ), 10 );
    }

    /**
     * Get settings values
     *
     * @since 1.0.0
     *
     * @return void
     */
    public function get_settings_value() {
        if ( ! wepos_current_user_can_manage() ) {
            wp_send_json_error( __( 'You have no permission to get settings value', 'wepos' ) );
        }

        $_post_data = wp_unslash( $_POST );

        if ( ! wp_verify_nonce( sanitize_text_field( $_post_data['nonce'] ), 'wepos_nonce' ) ) {
            wp_send_json_error( __( 'Invalid nonce', 'wepos' ) );
        }

        $settings = array();

        foreach ( $this->get_settings_sections() as $key => $section ) {
            $settings[$section['id']] = get_option( $section['id'], array() );
        }

        wp_send_json_success( $settings );
    }

    /**
     * Save settings value
     *
     * @since 1.0.0
     *
     * @return void
     */
    public function save_settings_value() {
        try {
            // These are store-wide options. Vendors, vendor staff and cashiers
            // hold manage_wepos too, but their settings are vendor-scoped and
            // saved through the REST settings endpoint, never here.
            if ( ! current_user_can( 'manage_woocommerce' ) ) {
                throw new \Exception( __( 'You are not authorized to perform this action.', 'wepos' ), 401 );
            }

            $_post_data = wp_unslash( $_POST );
            $nonce      = isset( $_post_data['nonce'] ) ? sanitize_text_field( $_post_data['nonce'] ) : '';

            if ( ! wp_verify_nonce( $nonce, 'wepos_nonce' ) ) {
                throw new \Exception( __( 'Invalid nonce', 'wepos' ), 403 );
            }

            $option_name = isset( $_post_data['section'] ) && is_string( $_post_data['section'] ) ? $_post_data['section'] : '';

            // The section is used as the option name, so it must be one of
            // our own sections — never an arbitrary WordPress option.
            if ( ! in_array( $option_name, $this->get_saveable_sections(), true ) ) {
                throw new \Exception( __( 'Setting not saved properly', 'wepos' ), 400 );
            }

            $settings_data = isset( $_post_data['settingsData'] ) ? $_post_data['settingsData'] : array();

            if ( ! is_array( $settings_data ) ) {
                throw new \Exception( __( 'Setting not saved properly', 'wepos' ), 400 );
            }

            // Merge so keys saved by the React settings page survive a legacy save.
            $existing     = get_option( $option_name, array() );
            $option_value = array_merge(
                is_array( $existing ) ? $existing : array(),
                $this->sanitize_options( $settings_data, $option_name )
            );
            $option_value = apply_filters( 'wepos_save_settings_value', $option_value );

            do_action( 'wepos_before_saving_settings', $option_name, $option_value );

            update_option( $option_name, $option_value );

            do_action( 'wepos_after_saving_settings', $option_name, $option_value );

            wp_send_json_success( array(
                'settings' => array(
                    'name'  => $option_name,
                    'value' => $option_value,
                ),
                'message' => __( 'Setting has been saved successfully.', 'wepos' ),
            ) );

        } catch ( \Exception $e ) {
            $error_code = $e->getCode() ? $e->getCode() : 422;
            wp_send_json_error( new \WP_Error( 'error_saving_wepos_settings', $e->getMessage() ), $error_code );
        }
    }

    /**
     * Get the sections the settings AJAX handler may save.
     *
     * A section qualifies only when it is a registered wePOS section that
     * also has registered fields, so a request can never name another option.
     * The Access section is React-only and has no fields, so it never qualifies.
     *
     * @since WEPOS_SINCE
     *
     * @return string[]
     */
    protected function get_saveable_sections() {
        $section_ids = array_column( $this->get_settings_sections(), 'id' );

        return array_values( array_intersect( $section_ids, array_keys( $this->get_settings_fields() ) ) );
    }

    /**
     * Sanitize callback for Settings API
     *
     * Keeps only the fields registered for the section and sanitizes each
     * one: its own sanitize_callback when it has one, otherwise by field type.
     *
     * @since 1.0.0
     * @since WEPOS_SINCE Added the `$section` parameter; unregistered fields are dropped.
     *
     * @param array  $options Submitted field values, keyed by field name.
     * @param string $section Section (option name) the values belong to.
     *
     * @return array
     */
    function sanitize_options( $options, $section = '' ) {
        $fields = $this->get_settings_fields();

        if ( ! is_array( $options ) || empty( $fields[ $section ] ) ) {
            return array();
        }

        $sanitized = array();

        foreach ( $fields[ $section ] as $field ) {
            $name = isset( $field['name'] ) ? $field['name'] : '';

            if ( '' === $name || ! array_key_exists( $name, $options ) ) {
                continue;
            }

            $value = $options[ $name ];
            $type  = isset( $field['type'] ) ? $field['type'] : 'text';

            if ( isset( $field['sanitize_callback'] ) && is_callable( $field['sanitize_callback'] ) ) {
                $sanitized[ $name ] = call_user_func( $field['sanitize_callback'], $value );
            } elseif ( 'wpeditor' === $type ) {
                $sanitized[ $name ] = is_scalar( $value ) ? wp_kses_post( (string) $value ) : '';
            } elseif ( 'textarea' === $type ) {
                $sanitized[ $name ] = is_scalar( $value ) ? sanitize_textarea_field( (string) $value ) : '';
            } else {
                $sanitized[ $name ] = map_deep( $value, 'sanitize_text_field' );
            }
        }

        return $sanitized;
    }

    /**
     * Get sanitization callback for given option slug
     *
     * @param string $slug option slug
     *
     * @return mixed string or bool false
     */
    function get_sanitize_callback( $slug = '' ) {
        if ( empty( $slug ) ) {
            return false;
        }

        // Iterate over registered fields and see if we can find proper callback
        foreach( $this->get_settings_fields() as $section => $options ) {
            foreach ( $options as $option ) {
                if ( $option['name'] != $slug ) {
                    continue;
                }

                // Return the callback name
                return isset( $option['sanitize_callback'] ) && is_callable( $option['sanitize_callback'] ) ? $option['sanitize_callback'] : false;
            }
        }

        return false;
    }

    /**
     * Load settings sections and fields
     *
     * @since 1.0.0
     *
     * @return void
     */
    public function settings_localize_data( $data ) {
        if ( ! is_admin() ) {
            return $data;
        }

        $data['settings_sections'] = $this->get_settings_sections();

        $settings_fields = array();
        foreach ( $this->get_settings_fields() as $key => $section_fields ) {
            foreach ( $section_fields as $settings_key => $value ) {
                $settings_fields[$key][$value['name']] = $value;
            }
        }

        $data['settings_fields']   = $settings_fields;

        return $data;
    }

    /**
     * Get setting sections
     *
     * @since 1.0.0
     *
     * @return array
     */
    public function get_settings_sections() {
        return wepos_get_settings_sections();
    }

    /**
     * Returns all the settings fields
     *
     * @since 1.0.0
     *
     * @return array settings fields
     */
    public function get_settings_fields() {
        return wepos_get_settings_fields();
    }

}
