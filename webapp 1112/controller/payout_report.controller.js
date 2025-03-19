sap.ui.define([
    'sap/ui/core/mvc/Controller',
    'sap/ui/model/json/JSONModel',
    "sap/ui/core/BusyIndicator",
    'sap/ui/core/library',
], function (Controller, JSONModel, BusyIndicator, coreLibrary) {
    "use strict";
    var ValueState = coreLibrary.ValueState;
    return Controller.extend("payoutdev.controller.payout_report", {
        /**
 * Initializes the component.
 *
 * @function
 * @public
 */
onInit: function () {
    var that = this; // Store reference to the current context

    // Retrieve the resource bundle from the Owner Component
    that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();

    // Retrieve the global model from the Owner Component
    that.globalModel = that.getOwnerComponent().getModel("globalModel");

    // Create a new JSONModel using the global model
    var oModel = new sap.ui.model.json.JSONModel(that.globalModel);

    // Set size limit for the model
    oModel.setSizeLimit(500);

    // Set the created model to the view with the name 'oModel'
    that.getView().setModel(oModel, "oModel");

    // Retrieve the URL property from the global model and assign it to 'URL' property of 'that' object
    that.URL = that.globalModel.URL;

    // Call the 'onCompanyCodeGet' function
    that.onCompanyCodeGet();
},


/**
 * Exports data from the payout report table to an Excel file.
 *
 * @function
 * @private
 */
onExport: function () {
    var oTreeTable = this.byId("payoutreport"); // Retrieve the payout report table

    // Expand the tree table to level 2
    oTreeTable.expandToLevel(2);

    // Retrieve resource bundle texts
    var sTextDownload = this.oResourceBundle.getText("DownloadConfirm");
    var PReportDownload = this.oResourceBundle.getText("PReportDownload");
    var PayoutReport = this.oResourceBundle.getText("PayoutReport");

    // Get the binding of the payout report table
    var oBinding = oTreeTable.getBinding();

    // Get all data from the binding context
    var aData = oBinding.getContexts().map(function (oContext) {
        return oContext.getObject();
    });

    // Create a JSON model with the retrieved data
    var aDataModel = new sap.ui.model.json.JSONModel(aData);

    // Set the model to the view with name 'myData'
    this.getView().setModel(aDataModel, "myData");

    // Retrieve the model
    var myDataModel = this.getView().getModel("myData");

    // Retrieve data array
    var myResultsArray = myDataModel.getProperty("/");

    // Display a confirmation message box
    sap.m.MessageBox.show(sTextDownload,
        sap.m.MessageBox.Icon.QUESTION,
        "Confirmation",
        [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
        function (oAction) {
            if (oAction === sap.m.MessageBox.Action.YES) {
                // Create a new workbook
                var workBook = XLSX.utils.book_new();
                
                // Convert data array to worksheet
                var workSheet = XLSX.utils.json_to_sheet(myResultsArray);
                
                // Append worksheet to workbook
                XLSX.utils.book_append_sheet(workBook, workSheet, PayoutReport);
                
                // Define filename and download the workbook as Excel file
                var sFilename = PReportDownload;
                XLSX.writeFile(workBook, sFilename);
            }
        }
    );

    // Collapse the payout report table
    oTreeTable.collapseAll();
},

        /**
 * Performs a search operation.
 *
 * @function
 * @private
 */
onSearch: function () {
    var that = this; // Store reference to the current context

    // Display a busy indicator
    BusyIndicator.show(0);

    // Asynchronous function to perform search
    setTimeout(function () {
        // Hide the busy indicator
        BusyIndicator.hide();

        // Retrieve selected values from controls
        var companycode = that.byId("addPayoutCompanySelect").getSelectedKey();
        var venture = that.byId("ventureselect").getSelectedKey();
        var productionmonth = that.byId("productionmonth").getValue();
        
        // Format the production month
        productionmonth = productionmonth.split('/').join('');

        // Perform AJAX call to fetch data
        jQuery.ajax({
            type: "GET",
            headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            },
            contentType: "application/json",
            url: that.URL + "/prafinalcalc?COMPANY_CODE=" + companycode + "&VENTURE=" + venture + `&POSDATE=` + productionmonth,
            dataType: "json",
            async: false,
            success: function (data) {
                // Create a JSON model with the retrieved data
                var oModelGetTableData = new sap.ui.model.json.JSONModel(data);
                oModelGetTableData.setSizeLimit(500);
                
                // Set the model to the view
                that.getView().setModel(oModelGetTableData, "oModelGetTableData");

                // Expand the table to the first level
                that.onExpandFirstLevel();
            },
            error: function (e) {
            },
        });
    });
},

        /**
 * Handles the change event of the Venture combo box.
 *
 * @function
 * @private
 * @param {sap.ui.base.Event} oEvent - The event object
 */
onVentureChange: function (oEvent) {
    // Retrieve the resource bundle text for valid venture
    var ValidVenture = this.oResourceBundle.getText("ValidVenture");

    // Retrieve the combo box control that triggered the event
    var oValidatedComboBox = oEvent.getSource();

    // Retrieve the selected key and entered value
    var sSelectedKey = oValidatedComboBox.getSelectedKey();
    var sValue = oValidatedComboBox.getValue();

    // Check if a valid Venture is selected or entered
    if (!sSelectedKey && sValue) {
        // If no key is selected but a value is entered, set the combo box to error state
        oValidatedComboBox.setValueState(sap.ui.core.ValueState.Error);
        oValidatedComboBox.setValueStateText(ValidVenture);
    } else {
        // If a key is selected or no value is entered, set the combo box to normal state
        oValidatedComboBox.setValueState(sap.ui.core.ValueState.None);
    }
},

        /**
 * Handles the change event of the Company combo box.
 *
 * @function
 * @private
 * @param {sap.ui.base.Event} oEvent - The event object
 */
onCompanyChange: function (oEvent) {
    // Retrieve the resource bundle text for valid company code
    var ValidCompanyCode = this.oResourceBundle.getText("ValidCompanyCode");

    // Retrieve the combo box control that triggered the event
    var oValidatedComboBox = oEvent.getSource();

    // Retrieve the selected key and entered value
    var sSelectedKey = oValidatedComboBox.getSelectedKey();
    var sValue = oValidatedComboBox.getValue();

    // Check if a valid Company code is selected or entered
    if (!sSelectedKey && sValue) {
        // If no key is selected but a value is entered, set the combo box to error state
        oValidatedComboBox.setValueState(sap.ui.core.ValueState.Error);
        oValidatedComboBox.setValueStateText(ValidCompanyCode);
    } else {
        // If a key is selected or no value is entered, set the combo box to normal state
        oValidatedComboBox.setValueState(sap.ui.core.ValueState.None);
    }

    // Store reference to the current context
    var that = this;

    // Display a busy indicator
    BusyIndicator.show(0);

    // Asynchronous function to handle company change
    setTimeout(function () {
        // Hide the busy indicator
        BusyIndicator.hide();

        // Clear table data and selected key of venture combo box
        var data = [];
        var oModelGetTableData = new sap.ui.model.json.JSONModel(data);
        that.getView().setModel(oModelGetTableData, "oModelGetTableData");
        that.byId("ventureselect").setSelectedKey();

        // Retrieve the selected company code
        let companycode = that.getView().byId("addPayoutCompanySelect").getSelectedKey();

        // Perform AJAX call to fetch venture data based on the selected company code
        jQuery.ajax({
            type: "GET",
            headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            },
            contentType: "application/json",
            url: that.URL + "/praventure_cc_2022/" + companycode,
            dataType: "json",
            async: false,
            success: function (data) {
                // Create a JSON model with the retrieved venture data
                var oModelPayoutVenture = new sap.ui.model.json.JSONModel(data);
                oModelPayoutVenture.setSizeLimit(500);
                
                // Set the model to the view with name 'oModelPayoutVenture'
                that.getView().setModel(oModelPayoutVenture, "oModelPayoutVenture");
            },
            error: function (e) {
                // Handle errors if any
            },
        });
    });
},

        /**
 * Retrieves company codes.
 *
 * @function
 * @private
 */
onCompanyCodeGet: function () {
    var that = this; // Store reference to the current context

    // Display a busy indicator
    BusyIndicator.show(0);

    // Asynchronous function to fetch company codes
    setTimeout(function () {
        // Hide the busy indicator
        BusyIndicator.hide();

        // AJAX call to retrieve company codes
        jQuery.ajax({
            type: "GET",
            headers: {
                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            },
            contentType: "application/json",
            url: that.URL + "/pracompanycode_cc_2022",
            dataType: "json",
            async: false,
            success: function (data) {
                // Create a JSON model with the retrieved data
                var oModelPayoutCompanyName = new sap.ui.model.json.JSONModel(data);
                
                // Set the model to the view with name 'oModelPayoutCompanyName'
                that.getView().setModel(oModelPayoutCompanyName, "oModelPayoutCompanyName");
            },
            error: function (e) {
                // Handle errors if any
            },
        });
    });
},

        /**
 * Collapses all nodes in the payout report table.
 *
 * @function
 * @private
 */
onCollapseAll: function () {
    // Retrieve the payout report table
    var oTreeTable = this.byId("payoutreport");
    
    // Collapse all nodes in the table
    oTreeTable.collapseAll();
},

/**
 * Expands the payout report table to the first level.
 *
 * @function
 * @private
 */
onExpandFirstLevel: function () {
    // Retrieve the payout report table
    var oTreeTable = this.byId("payoutreport");
    
    // Expand the payout report table to the first level
    oTreeTable.expandToLevel(2);
},
    });
});