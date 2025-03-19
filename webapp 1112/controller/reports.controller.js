sap.ui.define([
    'sap/ui/core/mvc/Controller'
    
], function (Controller) {
    "use strict";
    return Controller.extend("payoutdev.controller.reports", {

/**
 * Initializes the component.
 *
 * @function
 * @private
 */
        onInit: function () {
           },

           /**
 * Opens a new browser window with the specified URL for inquiry.
 *
 * @function
 * @private
 */
onPressStatmentInquiry: function () {
    // Open the specified URL in a new browser window
    window.open('https://sierradigitalinc.jp10.hcs.cloud.sap/sap/fpa/ui/tenants/ae599/bo/story/2F276002384CFFA8B4A835A7B1A963AA', "_blank");
},

           /**
 * Opens a new browser window with the specified URL for inquiry.
 *
 * @function
 * @private
 */
           onPressGrossInquiry: function () {
            // Open the specified URL in a new browser window
            window.open('https://sierradigitalinc.jp10.hcs.cloud.sap/sap/fpa/ui/tenants/ae599/bo/story/59E189851A0C94FFEB06A482050BAEBB', "_blank");
        },

                   /**
 * Opens a new browser window with the specified URL for inquiry.
 *
 * @function
 * @private
 */
                   onPressOwnerInquiry: function () {
    // Open the specified URL in a new browser window
    window.open('https://sierradigitalinc.jp10.hcs.cloud.sap/sap/fpa/ui/tenants/ae599/bo/story/4A2189851A0D89BADEE1E146B171E998', "_blank");
},

    });
});