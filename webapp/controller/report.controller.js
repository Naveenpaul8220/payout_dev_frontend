sap.ui.define([
    'sap/ui/core/mvc/Controller',
    'sap/ui/model/json/JSONModel',
    "sap/ui/core/BusyIndicator",
    'sap/ui/core/library',
    
], function (Controller, JSONModel, BusyIndicator, coreLibrary) {
    "use strict";
    var ValueState = coreLibrary.ValueState;
    return Controller.extend("payoutdev.controller.report", {

/**
 * Initializes the component.
 *
 * @function
 * @private
 */
        onInit: function () {
            // Storing reference to 'this' for later use
            var that = this;

            // Getting the i18n model from the Owner Component and retrieving the resource bundle
            that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();

            // Getting the global model from the Owner Component
        that.globalModel = that.getOwnerComponent().getModel("globalModel");

    // Creating a new JSONModel using the global model
    var oModel = new sap.ui.model.json.JSONModel(that.globalModel);

    // Setting size limit for the model
    oModel.setSizeLimit(500);

    // Setting the created model to the view with the name 'oModel'
    that.getView().setModel(oModel, "oModel");

    // Assigning the URL property from the global model to the 'URL' property of 'that' object
    that.URL = that.globalModel.URL;

    // Calling the 'onPayoutIDGet' function
    that.onPayoutIDGet();
        },

/**
 * Executes a search operation.
 *
 * @function
 * @private
 */
        onSearch: function () {
            var data = [];
            var oModelGetTableData = new JSONModel(data);
            this.getView().setModel(oModelGetTableData, "oModelGetTableData");
            var that = this;

            // Display a busy indicator while fetching data
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                // Retrieve values for payoutid and postingdate
                var payoutid = that.getView().byId("payoutid").getSelectedKey();
                var postingdate = that.getView().byId("postingmonth").getValue();
                postingdate = postingdate.split('/')
                postingdate = postingdate.toString().replaceAll(",", "");

                // Perform AJAX call to fetch data
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/praprovisioncalc?PAYOUT_ID=" + payoutid + `&POSDATE=` + postingdate,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        // Process the retrieved data
                        var arr1 = []
                        data.data.forEach(element1 => {
                            element1.TREE1.forEach(element => {
                                arr1.push(element);
                            })
                        });
                        arr1.forEach(element1 => {
                            element1.TREE2.forEach(element => {
                                // Format the document posting date
                                if (element.DOCUMENT_POSTING_DATE) {
                                    var date = element.DOCUMENT_POSTING_DATE.toString();
                                    var dataArray = date.split('');
                                    var format = dataArray[4] + '' + dataArray[5] + '-' + dataArray[6] + '' + dataArray[7] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3];
                                    element.DOCUMENT_POSTING_DATE_FORMAT = format.toString();
                                } else {
                                    element.DOCUMENT_POSTING_DATE_FORMAT = '';
                                }
                            })
                        });
                        // that.globalModel.PayoutTableData.data[0].TREE.forEach(element => {
                        //     if (element.PRODUCTION_MONTH) {
                        //         var date = element.PRODUCTION_MONTH.toString();
                        //         var dataArray = date.split('');
                        //         var format = dataArray[4] + '' + dataArray[5] + '-' + dataArray[6] + '' + dataArray[7] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3];
                        //         element.PRODUCTION_MONTH_FORMAT = format.toString();
                        //     } else {
                        //         element.PRODUCTION_MONTH_FORMAT = '';
                        //     }
                        // });
                        var oModelGetTableData = new JSONModel(data);
                        oModelGetTableData.setSizeLimit(500);
                        that.getView().setModel(oModelGetTableData, "oModelGetTableData");
                        
                        // var oModelTotalGross = new JSONModel({ "TotalGross": TotalGross });
                        // oModelTotalGross.setSizeLimit(500);
                        // that.getView().setModel(oModelTotalGross, "oModelTotalGross");
                    },
                    error: function (e) {
                    },
                });
            });
        },

/**
 * Handles exporting data from the report table.
 *
 * @function
 * @private
 */
        onExport: function(){
            // Retrieve the report table
            var oTreeTable = this.byId("reporttable");
            // Expand the tree table to level 2
            oTreeTable.expandToLevel(2);
            // Get the binding of the report table
            var oBinding = oTreeTable.getBinding();
            // Retrieve resource bundle texts
            var ReportDownload = this.oResourceBundle.getText("ReportDownload");
            var sTextDownload = this.oResourceBundle.getText("DownloadConfirm");
            var Report = this.oResourceBundle.getText("Report");
            // Retrieve selected indices from the table
            var aSelectedIndices = oTreeTable.getSelectedIndices();
                // If no rows are selected, export all data
    if (aSelectedIndices.length === 0) {
        // Get all data from the binding context
                    var aData = oBinding.getContexts().map(function(oContext) {
                        return oContext.getObject();
                    });

                    // Update date format and remove original format property
                    aData.map((r) => {r.DOCUMENT_POSTING__DATE = r.DOCUMENT_POSTING__DATE_FORMAT})
                    aData.map((r) => delete r.DOCUMENT_POSTING__DATE_FORMAT)

                    // Create a JSON model with the updated data
                    var aData = new sap.ui.model.json.JSONModel(aData);
                    // Set the model to the view
        this.getView().setModel(aData, "myData");
        
        // Retrieve the model
        var myDataModel = this.getView().getModel("myData");
        
        // Retrieve data array
        var myResultsArray = myDataModel.getProperty("/");
        
        // Display a confirmation message box
                
                    sap.m.MessageBox.show(sTextDownload,
                        sap.m.MessageBox.Icon.QUESTION,
                        "Confirmation",
                        [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                        function(oAction) {
                            if (oAction === sap.m.MessageBox.Action.YES) {
                                // Create a new workbook
                                var workBook = XLSX.utils.book_new();
                                // Convert data array to worksheet
                                var workSheet = XLSX.utils.json_to_sheet(myResultsArray);
                                // Append worksheet to workbook
                                XLSX.utils.book_append_sheet(workBook, workSheet, Report);
                                // Define filename and download the workbook as Excel file
                                var sFilename = ReportDownload;
                                XLSX.writeFile(workBook, sFilename);
                            }
                        }
                    );
                    var oTreeTable = this.byId("reporttable");
                    // Collapse the report table
                    oTreeTable.collapseAll();
                return;
            }            
        },

/**
 * Handles the change event of the Payout ID combo box.
 *
 * @private
 * @function
 * @param {sap.ui.base.Event} oEvent - The event object
 */
        onChangePayoutID: function(oEvent){
            // Retrieve the combo box control that triggered the event
    var oValidatedComboBox = oEvent.getSource();

    // Retrieve the selected key and entered value
    var sSelectedKey = oValidatedComboBox.getSelectedKey();
    var sValue = oValidatedComboBox.getValue();

    // Check if a valid Payout ID is entered
    if (!sSelectedKey && sValue) {
        // If no key is selected but a value is entered, set the combo box to error state
        oValidatedComboBox.setValueState(sap.ui.core.ValueState.Error);
        oValidatedComboBox.setValueStateText("Please enter a valid Payout ID!!");
    } else {
        // If a key is selected or no value is entered, set the combo box to normal state
        oValidatedComboBox.setValueState(sap.ui.core.ValueState.None);
    }
        },

/**
 * Retrieves Payout IDs.
 *
 * @function
 * @private
 */
        onPayoutIDGet: function () {
            var that = this;
            // Display a busy indicator while fetching data
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                // AJAX call to retrieve Payout IDs
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/provisionpayoutdisplay",
                    dataType: "json",
                    success: function (data) {
                        // Create a JSON model with the retrieved data
                var oModelGetPayoutID = new sap.ui.model.json.JSONModel(data);
                
                // Set size limit for the model
                oModelGetPayoutID.setSizeLimit(500);
                
                // Set the model to the view
                        that.getView().setModel(oModelGetPayoutID, "oModelGetPayoutID");
                    },
                    error: function (e) {
                    },
                });
            });
        },

/**
 * Collapses all nodes in the report table.
 *
 * @function
 * @private
 */
onCollapseAll: function () {
    // Retrieve the report table
    var oTreeTable = this.byId("reporttable");
    
    // Collapse all nodes in the table
    oTreeTable.collapseAll();
},

/**
 * Expands the report table to the first level.
 *
 * @function
 * @private
 */
onExpandFirstLevel: function () {
    // Retrieve the report table
    var oTreeTable = this.byId("reporttable");
    
    // Expand the report table to the first level
    oTreeTable.expandToLevel(2);
},

    });
});