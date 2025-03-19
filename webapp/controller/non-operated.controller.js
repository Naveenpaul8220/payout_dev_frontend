sap.ui.define([
    'sap/ui/core/mvc/Controller',
    'sap/ui/model/json/JSONModel',
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',
    "sap/ui/core/Fragment",
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageToast",
    'sap/m/MessageBox',
    "payoutdev/model/formatter", 'sap/ui/Device',
    'sap/ui/model/Sorter',
], function (Controller, JSONModel, Filter, FilterOperator, Fragment, BusyIndicator, MessageToast, MessageBox, formatter, Device, Sorter) {
    "use strict";
    return Controller.extend("payoutdev.controller.non-operated", {
        formatter: formatter,
        /**
 * Initializes the controller.
 *
 * @function
 * @public
 */
        onInit: function () {
            // Create a new local JSON model
            this.localModel = new sap.ui.model.json.JSONModel();

            // Set the local model to the view with the name 'localModel'
            this.getView().setModel(this.localModel, "localModel");

            var that = this; // Store reference to the current context

            // Retrieve the resource bundle and global model
            that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
            that.globalModel = that.getOwnerComponent().getModel("globalModel");

            // Create a new JSON model with the global model
            var oModel = new sap.ui.model.json.JSONModel(that.globalModel);

            // Set size limit for the model
            oModel.setSizeLimit(500);

            // Set the model to the view with the name 'oModel'
            that.getView().setModel(oModel, "oModel");

            // Retrieve the URL property from the global model and assign it to 'URL' property of 'that' object
            that.URL = that.globalModel.URL;
            that.onLoadNonopDisplay();
            // Load data
            that.onLoadData();

            // Load filter data
            that.onLoadFilterData();

            // Keeps reference to any of the created sap.m.ViewSettingsDialog-s in this sample
            that._mViewSettingsDialogs = {};
        },

        onLoadNonopDisplay: function () {
            var that = this; // Store reference to the current context

            // Display a busy indicator to indicate loading
            BusyIndicator.show(0);

            // Asynchronous function to fetch data
            setTimeout(function () {
                // Hide the busy indicator
                BusyIndicator.hide();

                // Perform AJAX call to fetch data from the server
                $.ajax({
                    url: that.URL + "/nonopdisplay", // URL to fetch data
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30" // Authorization token
                    },
                    dataType: "json", // Data type expected from the server response
                    async: false, // Synchronous request
                    success: function (data) {
                        // Preprocess the fetched data
                        data.data.forEach(element => {
                            // Format the STATEMENT_DATE if available
                            if (element.STATEMENT_DATE) {
                                var date = element.STATEMENT_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.STATEMENT_DATE_FORMAT = format.toString();
                            } else {
                                element.STATEMENT_DATE_FORMAT = '';
                            }
                            // Format the START_DATE if available
                            if (element.START_DATE) {
                                var date = element.START_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                                element.BEGIN_DATE_FORMAT = '';
                            }

                            // Format the END_DATE if available
                            if (element.END_DATE) {
                                var date = element.END_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.END_DATE_FORMAT = format.toString();
                            } else {
                                element.END_DATE_FORMAT = '';
                            }
                        });

                        // Create a JSON model with the preprocessed data
                        var oModelnonopDisplay = new sap.ui.model.json.JSONModel(data.data);
                        oModelnonopDisplay.setSizeLimit(500); // Set size limit for the model

                        // Set the model to the view with the name 'oModelnonopDisplay'
                        that.getView().setModel(oModelnonopDisplay, "oModelnonopDisplay");
                    },
                    error: function (e) {
                        console.error("error: " + e); // Log error message if request fails
                    }
                });
            });
        },

        onChangeEndDate: function () {
            let startdate = this.byId("idBeginf").getValue();
            let enddate = this.byId("idEndf").getValue();

            this.byId("statmentdate").setMinDate(new Date(startdate))
            this.byId("statmentdate").setMaxDate(new Date(enddate));
        },
        /**
 * Loads data from the server and preprocesses it before setting it to the model.
 *
 * @function
 * @private
 */
        onLoadData: function () {
            var that = this; // Store reference to the current context

            // Display a busy indicator to indicate loading
            BusyIndicator.show(0);

            // Asynchronous function to fetch data
            setTimeout(function () {
                // Hide the busy indicator
                BusyIndicator.hide();

                // Load company names
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/pracompanycode_cc_2022",
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        var oModelPayoutCompanyName = new JSONModel(data);
                        that.getView().setModel(oModelPayoutCompanyName, "oModelPayoutCompanyName");
                    },
                    error: function (e) {
                    },
                });

                jQuery.ajax({
                    type: "GET",
                    contentType: "application/json",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    url: that.URL + "/typedisplay",
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        // that.globalModel.PayoutAddPayoutType = data;
                        BusyIndicator.hide();
                        var oModelPayoutType = new JSONModel(data);
                        oModelPayoutType.setSizeLimit(500);
                        that.getView().setModel(oModelPayoutType, "oModelPayoutType");
                    },
                    error: function (e) {
                        BusyIndicator.hide();
                        console.log("error", e);
                    },
                });

                // Fetch Payout Status
                jQuery.ajax({
                    type: "GET",
                    contentType: "application/json",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    url: that.URL + "/statusdisplay",
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        // that.globalModel.PayoutAddStatus = data;
                        var oModelStatus = new JSONModel(data);
                        oModelStatus.setSizeLimit(500);
                        that.getView().setModel(oModelStatus, "oModelStatus");
                    },
                    error: function (e) {
                    },
                });
            });
        },

        onchangecompanycodeedit: function () {
            let that = this;
            let ccode = this.byId("getcompanycodeedit").getSelectedKey();

            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/praJVBPNumber_cc_2022/" + ccode,
                dataType: "json",
                async: true,
                success: function (data) {
                    // BusyIndicator.hide();
                    // Process the retrieved data and update the model
                    var oModelJVBPNUM = new JSONModel(data.data);
                    oModelJVBPNUM.setSizeLimit(500);
                    that.getView().setModel(oModelJVBPNUM, "oModelJVBPNUM");

                },
                error: function (e) {
                    //     BusyIndicator.hide()
                    console.log("error", e);
                },
            });

            // Display a busy indicator to indicate loading
            BusyIndicator.show(0);

            // Asynchronous function to fetch data
            setTimeout(function () {
                // Hide the busy indicator
                BusyIndicator.hide();
                // BusyIndicator.show(0);
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/nonopcostcenters?compcode=" + ccode,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        // BusyIndicator.hide();
                        // Process the retrieved data and update the model
                        var oModelCostcenter = new JSONModel(data);
                        oModelCostcenter.setSizeLimit(500);
                        that.getView().setModel(oModelCostcenter, "oModelCostcenter");

                    },
                    error: function (e) {
                        // BusyIndicator.hide()
                        console.log("error", e);
                    },
                });
            });
        },

        onChangeJVBPedit: function () {
            let that = this;
            let jvbp = this.byId("jvbpnumberedit").getSelectedKey();

            // Display a busy indicator to indicate loading
            BusyIndicator.show(0);

            // Asynchronous function to fetch data
            setTimeout(function () {
                // Hide the busy indicator
                BusyIndicator.hide();
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/praJVBPDetails_cc_2022/" + jvbp,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        // BusyIndicator.hide();
                        // console.log("jvbp", data.data[0].Name1);
                        that.byId("idOperatorNamefedit").setValue(data.data[0].Name1)
                        // that.opname = data.data[0].Name1;

                    },
                    error: function (e) {
                        // BusyIndicator.hide()
                        console.log("error", e);
                    },
                });
            });
        },

        onchangecompanycode: function (oEvent) {
            let that = this;
            // let ccode = this.byId("getcompanycode").getSelectedKey();
            // let ccode = this.companycode;
            // Get the selected company code
            // let companycode = that.byId("addPayoutCompanySelect").getSelectedKey();
            var ccode = oEvent.getParameters().selectedItem.getTitle();
            that.byId("getcompanycode").setValue(ccode);
            var companycodename = oEvent.getParameters().selectedItem.getInfo();
            that.companycode = ccode;
            that.companycodename = companycodename;

            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/praJVBPNumber_cc_2022/" + ccode,
                dataType: "json",
                async: true,
                success: function (data) {
                    // BusyIndicator.hide();
                    // Process the retrieved data and update the model
                    var oModelJVBPNUM = new JSONModel(data.data);
                    oModelJVBPNUM.setSizeLimit(500);
                    that.getView().setModel(oModelJVBPNUM, "oModelJVBPNUM");

                },
                error: function (e) {
                    //     BusyIndicator.hide()
                    console.log("error", e);
                },
            });

            // Display a busy indicator to indicate loading
            BusyIndicator.show(0);

            // Asynchronous function to fetch data
            setTimeout(function () {
                // Hide the busy indicator
                BusyIndicator.hide();
                // BusyIndicator.show(0);
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/nonopcostcenters?compcode=" + ccode,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        // BusyIndicator.hide();
                        // Process the retrieved data and update the model
                        var oModelCostcenter = new JSONModel(data);
                        oModelCostcenter.setSizeLimit(500);
                        that.getView().setModel(oModelCostcenter, "oModelCostcenter");

                    },
                    error: function (e) {
                        // BusyIndicator.hide()
                        console.log("error", e);
                    },
                });
            });
        },

        onChangeJVBP: function () {
            let that = this;
            let jvbp = this.byId("jvbpnumber").getSelectedKey();

            // Display a busy indicator to indicate loading
            BusyIndicator.show(0);

            // Asynchronous function to fetch data
            setTimeout(function () {
                // Hide the busy indicator
                BusyIndicator.hide();
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/praJVBPDetails_cc_2022/" + jvbp,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        // BusyIndicator.hide();
                        // console.log("jvbp", data.data[0].Name1);
                        that.byId("idOperatorNamef").setValue(data.data[0].Name1)
                        // that.opname = data.data[0].Name1;

                    },
                    error: function (e) {
                        // BusyIndicator.hide()
                        console.log("error", e);
                    },
                });
            });
        },

        onChangeoperator: function () {
            let that = this;
            let operator = that.byId("operator").getSelectedKey();
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/praJVBPDetails_cc_2022/" + operator,
                dataType: "json",
                async: false,
                success: function (data) {
                    // BusyIndicator.hide();
                    // console.log("jvbp", data.data[0].Name1);
                    // that.byId("idOperatorNamef").setValue(data.data[0].Name1)
                    that.opname = data.data[0].Name1;

                },
                error: function (e) {
                    // BusyIndicator.hide()
                    console.log("error", e);
                },
            });
        },

        onPressBalanceTemplate: function () {
            let newData = [];
            let rowDataJson = {
                // PAYOUT_ID: "",
                COST_CENTER: "",
                PAYOUT_BALANCE_DATE: "",
                PAYOUT_BALANCE: "",
                ADJUSTMENT_TYPE: "",
                DESCRIPTION: "",
                PAYOUT_CURRENT_BALANCE: ""
            };
            newData.push(rowDataJson);

            // Create a JSON model with the retrieved data
            var aDataModel = new sap.ui.model.json.JSONModel(newData);
            this.getView().setModel(aDataModel, "myData");

            // Get the data from the model
            var myDataModel = this.getView().getModel("myData");
            var myResultsArray = myDataModel.getProperty("/");

            // Prompt user to confirm download
            sap.m.MessageBox.show(
                "Do you want to download the data?",
                sap.m.MessageBox.Icon.QUESTION,
                "Confirmation",
                [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                function (oAction) {
                    // If user confirms, export data to Excel
                    if (oAction === sap.m.MessageBox.Action.YES) {
                        var workBook = XLSX.utils.book_new();
                        var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

                        // Specify column types
                        workSheet["!cols"] = [
                            // { wch: 20 }, // Payout_ID: Set width of the column
                            { wch: 20 }, // COST_CENTER
                            { wch: 25 }, // PAYOUT_BALANCE_DATE
                            { wch: 20 }, // PAYOUT_BALANCE
                            { wch: 20 }, // ADJUSTMENT_TYPE
                            { wch: 20 }, // DESCRIPTION
                        ];

                        // Set cell types (optional, but recommended)
                        workSheet["!merges"] = [];
                        XLSX.utils.book_append_sheet(workBook, workSheet, "Non-Operated Balance Template");
                        var sFilename = "Non-Operated Balance Template.xlsx";
                        XLSX.writeFile(workBook, sFilename);
                    }
                }
            );
            return;


            //     var sPath = sap.ui.require.toUrl("payoutdev/bulkupload_file/Non_Operated_Balance_Template.xlsx");
            // window.open(sPath);
        },

        /**
         * Exports the Upload Templete to an Excel file.
         *
         * @function
         * @private
         */
        // onPressTemplete: function() {       
        //     let newData = [];
        //     let rowDataJson = {
        //         Payout_ID: "",
        //         Company: "",
        //         Cost_Center: "",
        //         Description: "",
        //         API_Number: "",
        //         Operator_Code: "",
        //         Operator_Name: "",
        //         Statement_Date: "",
        //         Start_Date: "", // Date field
        //         End_Date: "",   // Date field
        //         Status: "",
        //         Payout_Basis: "",
        //         Type: "",
        //         Reason: "",
        //         Comments: ""
        //     };
        //     newData.push(rowDataJson);

        //     // Create a JSON model with the retrieved data
        //     var aDataModel = new sap.ui.model.json.JSONModel(newData);
        //     this.getView().setModel(aDataModel, "myData");

        //     // Get the data from the model
        //     var myDataModel = this.getView().getModel("myData");
        //     var myResultsArray = myDataModel.getProperty("/");

        //     // Prompt user to confirm download
        //     sap.m.MessageBox.show(
        //         "Do you want to download the data?",
        //         sap.m.MessageBox.Icon.QUESTION,
        //         "Confirmation",
        //         [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
        //         function(oAction) {
        //             // If user confirms, export data to Excel
        //             if (oAction === sap.m.MessageBox.Action.YES) {
        //                 var workBook = XLSX.utils.book_new();
        //                 var workSheet = XLSX.utils.json_to_sheet(myResultsArray);

        //                 // Specify column types
        //                 workSheet["!cols"] = [
        //                     { wch: 15 }, // Payout_ID: Set width of the column
        //                     { wch: 15 }, // Company
        //                     { wch: 15 }, // Cost_Center
        //                     { wch: 15 }, // Description
        //                     { wch: 15 }, // API_Number
        //                     { wch: 15 }, // Operator_Code
        //                     { wch: 15 }, // Operator_Name
        //                     { wch: 15 }, // Start_Date: Set width of the column
        //                     { wch: 15 }, // End_Date: Set width of the column
        //                     { wch: 15 }, // Status
        //                     { wch: 15 }, // Payout_Basis
        //                     { wch: 15 }, // Type
        //                     { wch: 15 }, // Reason
        //                     { wch: 15 }  // Comments
        //                 ];

        //                 // Set cell types (optional, but recommended)
        //                 workSheet["!merges"] = [];
        //                 XLSX.utils.book_append_sheet(workBook, workSheet, "Non-Operated Import Template");
        //                 var sFilename = "Non-Operated Import Template.xlsx";
        //                 XLSX.writeFile(workBook, sFilename);
        //             }
        //         }
        //     );
        //     return;
        // },
        onPressTemplete: function () {
            var sPath = sap.ui.require.toUrl("payoutdev/bulkupload_file/Non_Operated_Import_Template.xlsx");
            window.open(sPath);
        },
        /**
         * Uploads data to the server after preprocessing.
         *
         * @function
         * @private
         */
        Upload1: function () {
            var that = this;
            var operator = that.byId("operator").getSelectedKey();

            if (operator) {
                // Retrieve data from the local model
                var data = that.getView().getModel("localModel").getProperty("/NonOperatedImport");
                
                var length = data.length;
                var convertExcelDateToJSDate = function (serial) {
                    if(serial){
                        var utc_days = Math.floor(serial - 25569);
                        var utc_value = utc_days * 86400;
                        var date_info = new Date(utc_value * 1000);

                        // Correct for time zone offset
                        var local_date = new Date(date_info.getUTCFullYear(), date_info.getUTCMonth(), date_info.getUTCDate());

                        // Format the date as "yyyy-mm-dd"
                        var month = (local_date.getMonth() + 1).toString().padStart(2, '0');
                        var day = local_date.getDate().toString().padStart(2, '0');
                        var year = local_date.getFullYear();

                        return year + "-" + month + "-" + day;
                    }
                    
                };

                var payload = {
                    body: data.map(item => ({
                        PAYOUT_ID: item.Payout_ID,
                        COMPANY: item.Company,
                        COST_CENTER: item.Cost_Center,
                        DESCRIPTION: item.Description,
                        API_NUMBER: item.API_Number,
                        OPERATOR_CODE: item.Operator_Code,
                        OPERATOR_NAME: item.Operator_Name,
                        STATEMENT_DATE: convertExcelDateToJSDate(item.Statement_Date) || "",
                        START_DATE: convertExcelDateToJSDate(item.Start_Date) || "",
                        END_DATE: convertExcelDateToJSDate(item.End_Date) || "",
                        STATUS: item.Status,
                        PAYOUT_BASIS: item.Payout_Basis,
                        TYPE: item.Type,
                        REASON: item.Reason,
                        NON_OP_AFE_ID: item.AFE_ID,
                        NON_OP_AFE_DESCRIPTION: item.AFE_Description,
                        COMMENTS: item.Comments,
                    })),
                    cond: {
                        OP_CODE: operator,
                        OP_NAME: that.opname
                    },
                    "nonoptype": 'upload'
                };
                
                var oPayLoad = {
                    sMode: "NEW",
                    sDescription: `${length} Non-Operated Payout Ids have been successfully uploaded`,
                    sOldValue: "N/A",
                    sNewValue: "N/A"
                };

                sap.ui.core.BusyIndicator.show(0);

                // Perform AJAX call to upload data to the server
                $.ajax({
                    url: `${that.URL}/nonopadd?CREATED_BY=${that.globalModel.userinfoo}&OP_CODE=${operator}&OP_NAME=${that.opname}`,
                    type: 'POST',
                    data: JSON.stringify(payload),
                    contentType: 'application/json',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    success: function () {
                        sap.ui.core.BusyIndicator.hide();
                        that.getView().getModel("localModel").setProperty("/NonOperatedImport", []);
                        that.onLoadNonopDisplay();
                        sap.m.MessageToast.show("Uploaded data has been saved.");
                        that.onPostAuditLogs(oPayLoad);
                    },
                    error: function (e) {
                        sap.ui.core.BusyIndicator.hide();
                        var errorMessages = JSON.parse(e.responseText).errors;
                        var formattedMessage = errorMessages.join('\n');
                        sap.m.MessageBox.warning(formattedMessage, {
                            title: "Validation Errors"
                        });
                    }
                });

                // Destroy the upload control after upload
                that.byId("non-operated_import").destroy();
                that.pErrorLogPopover = undefined;
            } else {
                sap.m.MessageBox.warning("Please select the Operator");
            }
        },


        /**
 * Handles the event of uploading a file.
 *
 * @function
 * @private
 * @param {object} e - Event object containing information about the uploaded files.
 */
        onUploadFile: function (e) {
            var that = this;
            var file = e.getParameter("files")[0];

            if (file && window.FileReader) {
                var reader = new FileReader();

                reader.onload = function (event) {
                    var data = event.target.result;
                    var workbook = XLSX.read(data, { type: 'binary' });

                    workbook.SheetNames.forEach(function (sheetName) {
                        var sheetData = XLSX.utils.sheet_to_row_object_array(workbook.Sheets[sheetName]);

                        switch (sheetName) {
                            case 'Non-Operated Import Template':
                                that.processNonOperatedImportTemplate(sheetData);
                                break;
                        }
                    });
                };

                reader.onerror = function (ex) {
                    console.error(ex);
                    MessageBox.error("Error reading file. Please try again.");
                };

                reader.readAsBinaryString(file);
            }
        },
        processNonOperatedImportTemplate: function (data) {
            var localModel = this.getView().getModel("localModel");
            localModel.setProperty("/NonOperatedImport", data);
            console.log("NonOperatedImport", data);
            localModel.setSizeLimit(data.length); // Adjust size limit if needed
            localModel.refresh(true); // Refresh the model to reflect changes

            // MessageBox.show("Operated Payout data imported successfully.");
        },


        /**
 * Handles the selection of a row in the non-operated table.
 *
 * @function
 * @private
 * @param {object} oEvent - The event object triggered by the selection.
 */
        onSelectNonoperatedtable: function (oEvent) {

            var oTable = oEvent.getSource();
            var iSelectedIndex = oTable.getSelectedIndex();
            if (iSelectedIndex < 0) {
                return;
            }

            // Retrieve data from the selected row
            var data = {
                payoutID: oTable.getContextByIndex(iSelectedIndex).getObject().PAYOUT_ID,
                company: oTable.getContextByIndex(iSelectedIndex).getObject().COMPANY,
                APInum: oTable.getContextByIndex(iSelectedIndex).getObject().API_NUMBER,
                comments: oTable.getContextByIndex(iSelectedIndex).getObject().COMMENTS,
                CostCenter: oTable.getContextByIndex(iSelectedIndex).getObject().COST_CENTER,
                desc: oTable.getContextByIndex(iSelectedIndex).getObject().DESCRIPTION,
                edate: oTable.getContextByIndex(iSelectedIndex).getObject().END_DATE,
                edateformat: oTable.getContextByIndex(iSelectedIndex).getObject().END_DATE_FORMAT,
                icomments: oTable.getContextByIndex(iSelectedIndex).getObject().INTERNAL_COMMENTS,
                Partn: oTable.getContextByIndex(iSelectedIndex).getObject().OPERATOR_CODE,
                oname: oTable.getContextByIndex(iSelectedIndex).getObject().OPERATOR_NAME,
                pbasis: oTable.getContextByIndex(iSelectedIndex).getObject().PAYOUT_BASIS,
                reason: oTable.getContextByIndex(iSelectedIndex).getObject().REASON,
                sdate: oTable.getContextByIndex(iSelectedIndex).getObject().START_DATE,
                statementdate: oTable.getContextByIndex(iSelectedIndex).getObject().STATEMENT_DATE,
                sdateformat: oTable.getContextByIndex(iSelectedIndex).getObject().BEGIN_DATE_FORMAT,
                statementdateformat: oTable.getContextByIndex(iSelectedIndex).getObject().STATEMENT_DATE_FORMAT,
                status: oTable.getContextByIndex(iSelectedIndex).getObject().STATUS,
                PAYOUT_TYPE: oTable.getContextByIndex(iSelectedIndex).getObject().TYPE,
                NON_OP_AFE_ID: oTable.getContextByIndex(iSelectedIndex).getObject().NON_OP_AFE_ID,
                NON_OP_AFE_DESCRIPTION: oTable.getContextByIndex(iSelectedIndex).getObject().NON_OP_AFE_DESCRIPTION
            };
            this.nonopid = oTable.getContextByIndex(iSelectedIndex).getObject().NON_OP_ID
            // Set the selected payout ID to a property of the current object
            this.payoutID = data.payoutID;
            this.company = data.company
            // Set the data to the global model for further use
            this.globalModel.nanopviewsummary = data;
            this.lineitem = JSON.parse(JSON.stringify(data));
            // Create a JSON model with the selected data
            var oModelnanopviewsummary = new JSONModel(data);
            oModelnanopviewsummary.setSizeLimit(500);

            // Set the JSON model to the view model for binding
            this.getView().setModel(oModelnanopviewsummary, "oModelnanopviewsummary");
        },

        /**
 * Loads filter data from the server and sets it to a global model.
 *
 * @function
 * @private
 */
        onLoadFilterData: function () {
            var that = this;

            // Get the global model from the owner component
            that.globalModel = that.getOwnerComponent().getModel("globalModel");

            // Create a new JSON model with the global model data
            var oModel = new JSONModel(that.globalModel);

            // Set the size limit for the JSON model
            oModel.setSizeLimit(500);

            // Set the JSON model to the view model with a specific name
            that.getView().setModel(oModel, "oModel");

            // Send an AJAX request to fetch filter data from the server
            $.ajax({
                url: that.URL + "/filterarraydisplay",
                type: 'GET',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                dataType: "json",
                success: function (data) {
                    // Set the fetched filter data to the nanopfilter property of the global model
                    that.globalModel.nanopfilter = data.data;
                },
                error: function (e) {
                    console.log("error: " + e);
                }
            });
        },

        /**
 * Opens a dialog fragment for adding new non-operated items.
 *
 * @function
 * @private
 */
        onAdd: function () {
            var that = this;

            var oView = this.getView();


            // Check if the popover dialog fragment has been loaded
            if (!that.pErrorLogPopover) {
                // Load the popover dialog fragment asynchronously
                that.pErrorLogPopover = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.non-operated_add", // Fragment name to load
                    controller: that // Controller instance to be used in the fragment
                }).then(function (oDialog) {
                    // Once the fragment is loaded, add it as a dependent to the view
                    oView.addDependent(oDialog);
                    return oDialog; // Return the loaded dialog
                });
            }

            // After loading the fragment, open the dialog
            that.pErrorLogPopover.then(function (oDialog) {
                oDialog.open(); // Open the dialog
            });
        },

        /**
 * Saves the data entered in the dialog fragment for adding non-operated items.
 *
 * @function
 * @private
 */
        onSaveadd: function () {
            var that = this;
            let payout = that.getView().byId("idPayoutIDf").getValue()
            // let operator = that.byId("operator").getSelectedKey();
            // if (operator) {
            // Collect data from the input fields in the dialog fragment
            let data =
            {
                "body": [{
                    PAYOUT_ID: that.getView().byId("idPayoutIDf").getValue(),
                    COMPANY: that.companycode,
                    COST_CENTER: that.getView().byId("idCostcenterf").getSelectedKey(),
                    DESCRIPTION: that.getView().byId("idDescf").getValue(),
                    API_NUMBER: that.getView().byId("idAPIf").getValue(),
                    OPERATOR_CODE: that.getView().byId("jvbpnumber").getSelectedKey(),
                    OPERATOR_NAME: that.getView().byId("idOperatorNamef").getValue(),
                    STATEMENT_DATE: that.getView().byId("statmentdate").getValue(),
                    START_DATE: that.getView().byId("idBeginf").getValue(),
                    END_DATE: that.getView().byId("idEndf").getValue(),
                    STATUS: that.getView().byId("idStatusf").getSelectedKey(),
                    PAYOUT_BASIS: that.getView().byId("idPayoutBasisf").getSelectedKey(),
                    TYPE: that.getView().byId("idTypef").getSelectedKey(),
                    REASON: that.getView().byId("idReasonf").getValue(),
                    COMMENTS: that.getView().byId("idComments").getValue(),
                    INTERNAL_COMMENTS: that.getView().byId("idIComments").getValue(),
                    NON_OP_AFE_ID: that.getView().byId("idafidnonop").getValue(),
                    NON_OP_AFE_DESCRIPTION: that.getView().byId("idafiddescnonop").getValue()
                }],
                "cond": {
                    OP_CODE: that.getView().byId("jvbpnumber").getSelectedKey(),
                    OP_NAME: that.getView().byId("idOperatorNamef").getValue()
                },
                "nonoptype": 'manual'
            };
            let oPayLoad = {
                sMode: "NEW",
                sDescription: `Non-Operated Payout Id ${payout} has been created successfully`,
                sOldValue: "N/A",
                sNewValue: payout,
            };


            // Perform an AJAX POST request to save the data
            $.ajax({
                url: that.URL + `/nonopadd?CREATED_BY=${that.globalModel.userinfoo}`, // URL endpoint for adding non-operated items
                type: 'POST',
                data: JSON.stringify(data), // Data to be sent in the request
                contentType: 'application/json',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30" // Authorization token
                },
                success: function (data) {
                    // Upon successful addition, reload the data
                    that.onLoadNonopDisplay();
                    that.onPostAuditLogs(oPayLoad)
                    // Refresh the model bound to the view
                    that.getView().getModel("oModel").refresh();

                    // Destroy the dialog fragment
                    that.byId("Non-operated_add").destroy();

                    // Reset the popover dialog
                    that.pErrorLogPopover = undefined;
                },
                error: function (e) {
                    //  console.log("error: ", e); // Log any errors that occur
                    // Concatenate all error messages into a single string
                    let errorMessage = "The following validation errors occurred:\n\n";
                    e.responseJSON.errors.forEach(error => {
                        errorMessage += error + "\n";
                    });
                    // Display the error message in a MessageBox
                    MessageBox.error(errorMessage);
                }
            });


            // } else {
            //     MessageBox.warning("Please select the Operator")    
            // }
        },

        /**
 * Cancels the addition of a non-operated item and closes the dialog fragment.
 *
 * @function
 * @private
 */
        onCanceladd: function () {
            // Destroy the dialog fragment
            this.byId("Non-operated_add").destroy();

            // Reset the popover dialog
            this.pErrorLogPopover = undefined;
        },

        /**
 * Displays the summary of a non-operated item.
 * Opens a dialog fragment to view the summary if a payout ID is available.
 * Shows a warning message if no payout ID is available.
 *
 * @function
 * @private
 */
        onViewSummary: function () {
            // Get the payout ID
            var payoutID = this.byId("idpayoutProvisionGroup").getText();

            // Check if a payout ID is available
            if (payoutID !== "") {
                var oView = this.getView();
                var that = this;
                if (!that.pErrorLogPopover) {
                    // Load the fragment for viewing the summary
                    that.pErrorLogPopover = Fragment.load({
                        id: oView.getId(),
                        name: "payoutdev.view.non-operated_viewsummary",
                        controller: that
                    }).then(function (oDialog) {
                        oView.addDependent(oDialog);
                        return oDialog;
                    });
                }
                // Open the dialog fragment to view the summary
                that.pErrorLogPopover.then(function (oDialog) {
                    oDialog.open();
                });
            } else {
                // Show a warning message if no payout ID is available
                MessageBox.warning("Please select the line item");
            }
        },

        /**
         * Closes the dialog fragment for viewing the summary.
         *
         * @function
         * @private
         */
        onCloseviewsummary: function () {
            // Destroy the dialog fragment
            this.byId("non-operated_viewsummary").destroy();
            // Reset the popover dialog
            this.pErrorLogPopover = undefined;
        },

        /**
         * Loads balance adjustment data for the selected payout.
         * Updates the global model and refreshes the view model.
         *
         * @function
         * @private
         */
        onLoadnonopBaladj: function () {
            var payout_ID = this.payoutID;
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                // Fetch balance adjustment data for the selected payout
                $.ajax({
                    url: that.URL + "/nonopbal/get?PAYOUT_ID='" + payout_ID + "'",
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    async: false,
                    dataType: "json",
                    success: function (data) {
                        data.data.forEach(element => {
                            if (element.PAYOUT_BALANCE_DATE) {
                                var date = element.PAYOUT_BALANCE_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.PAYOUT_BALANCE_DATE = format.toString();
                            } else {
                                element.PAYOUT_BALANCE_DATE = '';
                            }
                        });
                        var oModelnanopbalance = new JSONModel(data);
                        oModelnanopbalance.setSizeLimit(500);
                        that.getView().setModel(oModelnanopbalance, "oModelnanopbalance");
                    },
                    error: function (e) {
                        // Handle error
                    }
                });
            });
        },

        /**
 * Displays the balance of a non-operated item.
 * Loads the non-operated balance adjustments and opens a dialog fragment to display the balance if a payout ID is available.
 * Shows a warning message if no payout ID is available.
 *
 * @function
 * @private
 */
        onBalance: function () {
            // Get the payout ID
            var payoutID = this.byId("idpayoutProvisionGroup").getText();

            // Check if a payout ID is available
            if (payoutID !== "") {
                // Load the non-operated balance adjustments
                this.onLoadnonopBaladj();

                var oView = this.getView();
                var that = this;
                if (!that.pErrorLogPopover) {
                    // Load the fragment for displaying the balance
                    that.pErrorLogPopover = Fragment.load({
                        id: oView.getId(),
                        name: "payoutdev.view.non-operated_balance",
                        controller: that
                    }).then(function (oDialog) {
                        oView.addDependent(oDialog);
                        return oDialog;
                    });
                }
                // Open the dialog fragment to display the balance
                that.pErrorLogPopover.then(function (oDialog) {
                    oDialog.open();
                });
            } else {
                // Show a warning message if no payout ID is available
                MessageBox.warning("Please select the line item");
            }
        },

        /**
         * Closes the dialog fragment for displaying the balance.
         *
         * @function
         * @private
         */
        onCloseBalance: function () {
            // Destroy the dialog fragment
            this.byId("non-operated_balance").destroy();
            // Reset the popover dialog
            this.pErrorLogPopover = undefined;
            this.balanceid = undefined;
        },

        /**
 * Opens a dialog fragment to import data for non-operated items.
 *
 * @function
 * @private
 */
        onImport: function () {
            var oView = this.getView();
            var that = this;
            that.localModel.setData({
                items: []
            });
            if (!that.pErrorLogPopover) {
                // Load the fragment for importing data
                that.pErrorLogPopover = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.non-operated_import",
                    controller: that
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }
            // Open the dialog fragment
            that.pErrorLogPopover.then(function (oDialog) {
                oDialog.open();
            });

            var that = this;
            BusyIndicator.show(0);
            $.ajax({
                url: that.URL + "/getOperators",
                type: 'GET',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                async: false,
                dataType: "json",
                success: function (data) {
                    BusyIndicator.hide()
                    var oModeloperators = new JSONModel(data);
                    oModeloperators.setSizeLimit(500);
                    that.getView().setModel(oModeloperators, "oModeloperators");
                    // console.log("oModeloperators", oModeloperators);
                },
                error: function (e) {
                    // Handle error
                    BusyIndicator.hide();
                    console.log("error", e);
                }
            });
        },

        /**
         * Closes the dialog fragment for importing data.
         *
         * @function
         * @private
         */
        onCloseErrorLogPopover: function () {

            this.localModel.setData({
                items: []
            });
            // Destroy the dialog fragment
            this.byId("non-operated_import").destroy();
            // Reset the popover dialog
            this.pErrorLogPopover = undefined;
        },

        /**
 * Opens a dialog fragment to import data for non-operated balance.
 *
 * @function
 * @private
 */
        onImport1: function () {
            // Close the current dialog fragment
            this.byId("non-operated_balance").destroy();
            this.pErrorLogPopover = undefined;
            var oView = this.getView();
            var that = this;
            if (!that.pErrorLogPopover) {
                // Load the fragment for importing data
                that.pErrorLogPopover = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.non-operated_balance_upload",
                    controller: that
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }
            // Open the dialog fragment
            that.pErrorLogPopover.then(function (oDialog) {
                oDialog.open();
            });
        },

        /**
         * Closes the dialog fragment for importing data and opens another dialog fragment for non-operated balance.
         *
         * @function
         * @private
         */
        onCloseErrorLogPopover1: function () {
            // Destroy the dialog fragment
            this.byId("non-operated_balance_upload").destroy();
            this.pErrorLogPopover = undefined;
            var oView = this.getView();
            var that = this;
            if (!that.pErrorLogPopover) {
                // Load the fragment for non-operated balance
                that.pErrorLogPopover = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.non-operated_balance",
                    controller: that
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }
            // Open the dialog fragment
            that.pErrorLogPopover.then(function (oDialog) {
                oDialog.open();
            });
        },

        /**
         * Handles the change event when a selection is made.
         *
         * @function
         * @private
         * @param {sap.ui.base.Event} oEvent - The event object
         */
        onSelectChange1: function (oEvent) {
            // Get the reference to the table
            var oPayoutID = this.getView().byId("idProductsTable");

            // Get the binding for the table items
            var oItemsBinding = oPayoutID.getBinding("rows");

            // Get the selected values from the dropdowns
            var selectedItems = this.getView().byId("slpayoutID").getSelectedKey();
            var selectedCost = this.getView().byId("idCostcenter").getSelectedKey();
            var selectedAPI = this.getView().byId("idAPI").getSelectedKey();

            // Create filters based on the selected values
            var oFilter = [
                new Filter("PAYOUT_ID", FilterOperator.EQ, selectedItems),
                new Filter("COST_CENTER", FilterOperator.EQ, selectedCost),
                new Filter("API_NUMBER", FilterOperator.EQ, selectedAPI),
            ];

            // Apply filters to the table binding
            oItemsBinding.filter(oFilter);
        },

        /**
 * Handles the change event when selections are made.
 *
 * @function
 * @private
 */
        onSelectChange: function () {
            // Get the selected values from the dropdowns
            var selectedItems = this.getView().byId("slpayoutID").getSelectedKey();
            var selectedCost = this.getView().byId("idCostcenter").getSelectedKey();

            // Create filters based on the selected values
            var oFilter = new sap.ui.model.Filter("PAYOUT_ID", sap.ui.model.FilterOperator.Contains, selectedItems);
            var oFilter1 = new sap.ui.model.Filter("COST_CENTER", sap.ui.model.FilterOperator.Contains, selectedCost);
            var comFil = new sap.ui.model.Filter([oFilter, oFilter1]);

            // Get the reference to the list
            var oList = sap.ui.getCore().byId("idProductsTable");

            // Apply filters to the list binding
            oList.getBinding("rows").filter(comFil, sap.ui.model.FilterType.Application);
        },

        /**
         * Handles the cancellation action.
         *
         * @function
         * @private
         */
        onCancel: function () {
            // Get the reference to the table
            var oPayoutID = this.getView().byId("idProductsTable");

            // Get the binding for the table items
            var oItemsBinding = oPayoutID.getBinding("rows");

            // Clear any existing filters
            var oFilter = [];

            // Apply empty filter to the table binding
            oItemsBinding.filter(oFilter);
        },

        /**
 * Handles the file upload event.
 *
 * @function
 * @private
 * @param {sap.ui.base.Event} e - The event object containing the uploaded files
 */
        onUploadFile1: function (e) {
            // Get the first uploaded file from the event parameter
            var file = e.getParameter("files") && e.getParameter("files")[0];

            // Call the _import1 function to handle the uploaded file
            this._import1(file);
        },

        /**
 * Handles the import of data from an Excel file.
 *
 * @function
 * @private
 * @param {File} file - The Excel file to import
 */
        _import1: function (file) {
            var that = this;
            var excelData = {};

            // Check if file exists and FileReader is supported
            if (file && window.FileReader) {
                var reader = new FileReader();

                // When file is loaded
                reader.onload = function (e) {
                    var data = e.target.result;
                    // Read the Excel file
                    var workbook = XLSX.read(data, { type: 'binary' });

                    // Iterate over each sheet in the workbook
                    workbook.SheetNames.forEach(function (sheetName) {
                        // Convert each sheet to row objects and store in excelData
                        excelData = XLSX.utils.sheet_to_row_object_array(workbook.Sheets[sheetName], { raw: false });

                        excelData.forEach((element) => {
                            if (element.PAYOUT_BALANCE_DATE) {
                                var inputDateStr = element.PAYOUT_BALANCE_DATE;
                                var parts = inputDateStr.split('/');
                                // Convert the two-digit year to a number
                                var year = parseInt(parts[2]);

                                // If year is less than 50, assume it's in the 21st century (2000-2049), otherwise, assume it's in the 20th century (1950-1999)
                                if (year < 80) {
                                    year += 2000; // Add 2000 to convert to 21st century
                                } else {
                                    year += 1900; // Add 1900 to convert to 20th century
                                }

                                var month = parts[0].length;
                                if (month == 1) {
                                    var monthfull = "0" + parts[0]
                                } else {
                                    var monthfull = parts[0]
                                }
                                var day = parts[1].length;
                                if (day == 1) {
                                    var dayfull = "0" + parts[1]
                                } else {
                                    var dayfull = parts[1]
                                }

                                element.PAYOUT_BALANCE_DATE = monthfull + "/" + dayfull + "/" + year;
                            }
                            if (element) {
                                element.PAYOUT_ID = that.payoutID;
                            }
                        });
                    });

                    // Store excelData in the context of the object
                    that.excelData = excelData;

                    // Create a JSON model with the Excel data
                    var oModelnanopbalance = new JSONModel(excelData);
                    oModelnanopbalance.setSizeLimit(500);
                    // Set the JSON model to the view
                    that.getView().setModel(oModelnanopbalance, "oModelnanopbalance");
                };

                // Error handling for file reading
                reader.onerror = function (ex) {
                    console.error(ex);
                };

                // Read the file as binary string
                reader.readAsBinaryString(file);
            }
        },

        /**
 * Handles the press event to add a non-operated balance.
 *
 * @function
 * @private
 */
        onPressBalanceAdd: function () {
            // // Destroy existing non-operated balance if any
            // this.byId("non-operated_balance").destroy();
            // this.pErrorLogPopover = undefined;

            // var oView = this.getView();
            // var that = this;

            // // Load the fragment for adding non-operated balance
            // if (!that.pErrorLogPopover) {
            //     that.pErrorLogPopover = Fragment.load({
            //         id: oView.getId(),
            //         name: "payoutdev.view.non-operated_balance_add",
            //         controller: that
            //     }).then(function (oDialog) {
            //         oView.addDependent(oDialog);
            //         return oDialog;
            //     });
            // }

            // // Open the fragment dialog
            // that.pErrorLogPopover.then(function (oDialog) {
            //     oDialog.open();
            // });

            if (!this.balanceaddfragment) {
                this.balanceaddfragment = sap.ui.xmlfragment("payoutdev.view.non-operated_balance_add", this);
                this.getView().addDependent(this.balanceaddfragment);
                this.balanceaddfragment.open();
            } else {
                this.balanceaddfragment.open();
            }
        },

        /**
         * Handles the close event of the non-operated balance addition dialog.
         *
         * @function
         * @private
         */
        onClosebalanceAdd: function () {
            // // Destroy existing non-operated balance addition dialog
            // this.byId("non-operated_balance_add").destroy();
            // this.pErrorLogPopover = undefined;

            // var oView = this.getView();
            // var that = this;

            // // Load the fragment for non-operated balance
            // if (!that.pErrorLogPopover) {
            //     that.pErrorLogPopover = Fragment.load({
            //         id: oView.getId(),
            //         name: "payoutdev.view.non-operated_balance",
            //         controller: that
            //     }).then(function (oDialog) {
            //         oView.addDependent(oDialog);
            //         return oDialog;
            //     });
            // }

            // // Open the fragment dialog
            // that.pErrorLogPopover.then(function (oDialog) {
            //     oDialog.open();
            // });

            this.balanceaddfragment.close();
        },

        /**
 * Handles the press event to edit a non-operated balance.
 *
 * @function
 * @private
 */
        onPressBalanceEdit: function () {
            // Destroy existing non-operated balance if any
            // this.byId("non-operated_balance").destroy();
            // this.pErrorLogPopover = undefined;
            if (this.balanceid) {

                // var oView = this.getView();
                // var that = this;

                // // Load the fragment for editing non-operated balance
                // if (!that.pErrorLogPopover) {
                //     that.pErrorLogPopover = Fragment.load({
                //         id: oView.getId(),
                //         name: "payoutdev.view.non-operated_balance_edit",
                //         controller: that
                //     }).then(function (oDialog) {
                //         oView.addDependent(oDialog);
                //         return oDialog;
                //     });
                // }

                // // Open the fragment dialog
                // that.pErrorLogPopover.then(function (oDialog) {
                //     oDialog.open();
                // });

                if (!this.balancefragment) {
                    this.balancefragment = sap.ui.xmlfragment("payoutdev.view.non-operated_balance_edit", this);
                    this.getView().addDependent(this.balancefragment);
                    this.balancefragment.open();
                } else {
                    this.balancefragment.open();
                }
            } else {
                MessageBox.warning("Please select the line item")
            }
        },

        /**
         * Handles the close event of the non-operated balance edit dialog.
         *
         * @function
         * @private
         */
        onClosebalanceEdit: function () {
            // // Destroy existing non-operated balance edit dialog
            // this.byId("non-operated_balance_edit").destroy();
            // this.pErrorLogPopover = undefined;

            // var oView = this.getView();
            // var that = this;

            // // Load the fragment for non-operated balance
            // if (!that.pErrorLogPopover) {
            //     that.pErrorLogPopover = Fragment.load({
            //         id: oView.getId(),
            //         name: "payoutdev.view.non-operated_balance",
            //         controller: that
            //     }).then(function (oDialog) {
            //         oView.addDependent(oDialog);
            //         return oDialog;
            //     });
            // }

            // // Open the fragment dialog
            // that.pErrorLogPopover.then(function (oDialog) {
            //     oDialog.open();
            // });

            this.balancefragment.close();
            this.balanceid = undefined;
        },

        /**
 * Handles the save action for adding a non-operated balance.
 *
 * @function
 * @private
 */
        onSavebalanceAdd: function () {
            // Get the text for update confirmation
            var sTextUpdateConfirm = this.oResourceBundle.getText("UpdateConfirmPayout");
            var oView = sap.ui.getCore();
            // Get values from input fields
            var PayoutID = oView.byId("PayoutIDAdd").getValue();
            var CostCenter = oView.byId("CostCenterAdd").getValue();
            var PayoutBalanceDate = oView.byId("PayoutBalanceDateAdd").getValue();
            var PayoutBalance = oView.byId("PayoutBalanceAdd").getValue();
            var AdjustmentType = oView.byId("AdjustmentTypeAdd").getValue();
            var Description = oView.byId("DescriptionAdd").getValue();
            let currentbalance = oView.byId("payoutcurrentbalance").getValue();
            // Prepare data object
            var data = {
                "PAYOUT_ID": PayoutID,
                "COST_CENTER": CostCenter,
                "PAYOUT_BALANCE_DATE": PayoutBalanceDate,
                "PAYOUT_BALANCE": PayoutBalance,
                "ADJUSTMENT_TYPE": AdjustmentType,
                "DESCRIPTION": Description,
                "PAYOUT_CURRENT_BALANCE": currentbalance
            };

            var that = this;
            if (PayoutID && CostCenter && PayoutBalanceDate && PayoutBalance && AdjustmentType && currentbalance) {
                let oPayLoad = {
                    sMode: "NEW",
                    sDescription: `Balance Adjustment has been created for Non-Operated Payout ID ${PayoutID} `,
                    sOldValue: "N/A",
                    sNewValue: PayoutID,
                };

                sap.m.MessageBox.show("Do you want to add the data?",
                    sap.m.MessageBox.Icon.QUESTION,
                    "Confirmation",
                    [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                    function (oAction) {
                        if (oAction === sap.m.MessageBox.Action.YES) {
                            // Send AJAX request to save the data
                            $.ajax({
                                url: that.URL + "/nonopbal/post",
                                type: 'POST',
                                data: JSON.stringify(data),
                                contentType: 'application/json',
                                headers: {
                                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                },
                                success: function (data) {
                                    // Reload non-operated balance adjustment data
                                    that.onLoadnonopBaladj();
                                    // Show success message
                                    MessageToast.show(`Balance for ${PayoutID} has been created successfully`);
                                    that.onPostAuditLogs(oPayLoad)
                                    that.balanceaddfragment.close();
                                },
                                error: function (e) {
                                    console.log("error: " + e);
                                }
                            });
                        }
                    });
                // Destroy the dialog for adding non-operated balance
                // that.byId("non-operated_balance_add").destroy();
                // that.pErrorLogPopover = undefined;
            } else {
                MessageBox.warning("Mandatory fields should not be empty")
            }

            // var oView = this.getView();
            // var that = this;

            // // Load the fragment for non-operated balance
            // if (!that.pErrorLogPopover) {
            //     that.pErrorLogPopover = Fragment.load({
            //         id: oView.getId(),
            //         name: "payoutdev.view.non-operated_balance",
            //         controller: that
            //     }).then(function (oDialog) {
            //         oView.addDependent(oDialog);
            //         return oDialog;
            //     });
            // }

            // // Open the fragment dialog
            // that.pErrorLogPopover.then(function (oDialog) {
            //     oDialog.open();
            // });
        },

        /**
 * Handles the press event on a line item.
 *
 * @function
 * @private
 * @param {sap.ui.base.Event} oEvent - The event object
 */
        onPressLineItem: function (oEvent) {
            var oTable = oEvent.getSource();
            var iSelectedIndex = oTable.getSelectedIndex();
            if (iSelectedIndex < 0) {
                return;
            }

            // Extract data from the clicked line item
            let data = {
                PAYOUT_ID: oTable.getContextByIndex(iSelectedIndex).getObject().PAYOUT_ID,
                COST_CENTER: oTable.getContextByIndex(iSelectedIndex).getObject().COST_CENTER,
                PAYOUT_BALANCE_DATE: oTable.getContextByIndex(iSelectedIndex).getObject().PAYOUT_BALANCE_DATE,
                PAYOUT_BALANCE: oTable.getContextByIndex(iSelectedIndex).getObject().PAYOUT_BALANCE,
                ADJUSTMENT_TYPE: oTable.getContextByIndex(iSelectedIndex).getObject().ADJUSTMENT_TYPE,
                DESCRIPTION: oTable.getContextByIndex(iSelectedIndex).getObject().DESCRIPTION,
                NON_OP_BALANCE_ID: oTable.getContextByIndex(iSelectedIndex).getObject().NON_OP_BALANCE_ID,
                PAYOUT_CURRENT_BALANCE: oTable.getContextByIndex(iSelectedIndex).getObject().PAYOUT_CURRENT_BALANCE
            };

            // Set the extracted data to a global model property
            this.globalModel.presslineitem = data;
            this.balancelineitem = JSON.parse(JSON.stringify(data));
            // Store NON_OP_BALANCE_ID for further reference
            this.balanceid = data.NON_OP_BALANCE_ID;
        },

        /**
 * Handles the save action for editing a non-operated balance.
 *
 * @function
 * @private
 */
        onSavebalanceEdit: function () {
            // Get the text for update confirmation
            var sTextUpdateConfirm = this.oResourceBundle.getText("UpdateConfirmPayout");
            var oView = sap.ui.getCore();
            // Get values from input fields
            var PayoutID = oView.byId("PayoutIDEdit").getValue();
            var CostCenter = oView.byId("CostCenterEdit").getValue();
            var PayoutBalanceDate = oView.byId("PayoutBalanceDateEdit").getValue();
            var PayoutBalance = oView.byId("PayoutBalanceEdit").getValue();
            var AdjustmentType = oView.byId("AdjustmentTypeEdit").getValue();
            var Description = oView.byId("DescriptionEdit").getValue();
            let currentbalance = oView.byId("payoutcurrentEdit").getValue();

            let parts = PayoutBalanceDate.split("/");
            let formattedDate = `${parts[2]}-${parts[0]}-${parts[1]}`;
            // Prepare data object
            var formData = {
                "condition": {
                    "NON_OP_BALANCE_ID": this.balanceid
                },
                "requestBody": {
                    "PAYOUT_ID": PayoutID,
                    "COST_CENTER": CostCenter,
                    "PAYOUT_BALANCE_DATE": formattedDate,
                    "PAYOUT_BALANCE": PayoutBalance,
                    "ADJUSTMENT_TYPE": AdjustmentType,
                    "DESCRIPTION": Description,
                    "PAYOUT_CURRENT_BALANCE": currentbalance
                }
            };

            var that = this;
            if (PayoutID && CostCenter && PayoutBalanceDate && PayoutBalance && AdjustmentType && currentbalance) {
                let nonopbalanceauditlogs = [
                    {
                        "CREATED_BY": that.globalModel.userinfoo,
                        "REQUEST_MODE": "UPDATE",
                        "DESCRIPTION": `Cost Center for Non-Operated Payout ID ${PayoutID} has been updated in Balance Adjustment`,
                        "OLD_VALUE": that.balancelineitem.COST_CENTER,
                        "NEW_VALUE": CostCenter,
                    }, {
                        "CREATED_BY": that.globalModel.userinfoo,
                        "REQUEST_MODE": "UPDATE",
                        "DESCRIPTION": `Payout Balance Date for Non-Operated Payout ID ${PayoutID}  has been updated in Balance Adjustment`,
                        "OLD_VALUE": that.balancelineitem.PAYOUT_BALANCE_DATE,
                        "NEW_VALUE": PayoutBalanceDate,
                    }, {
                        "CREATED_BY": that.globalModel.userinfoo,
                        "REQUEST_MODE": "UPDATE",
                        "DESCRIPTION": `Payout Balance for Non-Operated Payout ID ${PayoutID} has been updated in Balance Adjustment`,
                        "OLD_VALUE": that.balancelineitem.PAYOUT_BALANCE,
                        "NEW_VALUE": PayoutBalance,
                    }, {
                        "CREATED_BY": that.globalModel.userinfoo,
                        "REQUEST_MODE": "UPDATE",
                        "DESCRIPTION": `Adjustment Type for Non-Operated Payout ID ${PayoutID} has been updated in Balance Adjustment`,
                        "OLD_VALUE": that.balancelineitem.ADJUSTMENT_TYPE,
                        "NEW_VALUE": AdjustmentType,
                    }, {
                        "CREATED_BY": that.globalModel.userinfoo,
                        "REQUEST_MODE": "UPDATE",
                        "DESCRIPTION": `Current Balance for Non-Operated Payout ID ${PayoutID} has been updated in Balance Adjustment`,
                        "OLD_VALUE": that.balancelineitem.PAYOUT_CURRENT_BALANCE,
                        "NEW_VALUE": currentbalance,
                    },
                    {
                        "CREATED_BY": that.globalModel.userinfoo,
                        "REQUEST_MODE": "UPDATE",
                        "DESCRIPTION": `Description for Non-Operated Payout ID ${PayoutID} has been updated in Balance Adjustment`,
                        "OLD_VALUE": that.balancelineitem.DESCRIPTION,
                        "NEW_VALUE": Description,
                    },
                ]

                nonopbalanceauditlogs = nonopbalanceauditlogs.filter(log => log.OLD_VALUE !== log.NEW_VALUE);

                sap.m.MessageBox.show("Do you want to update the data?",
                    sap.m.MessageBox.Icon.QUESTION,
                    "Confirmation",
                    [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                    function (oAction) {
                        if (oAction === sap.m.MessageBox.Action.YES) {
                            this.balanceid = undefined;
                            // Send AJAX request to update the data
                            $.ajax({
                                url: that.URL + `/nonopbal/update?CREATED_BY=${that.globalModel.userinfoo}`,
                                type: 'PUT',
                                contentType: 'application/json; charset=utf-8',
                                dataType: 'json',
                                data: JSON.stringify(formData),
                                headers: {
                                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                },
                                success: function (data) {
                                    // Reload non-operated balance adjustment data
                                    that.onLoadnonopBaladj();
                                    // Show success message
                                    MessageToast.show(`Balance for ${PayoutID} has been updated successfully`)
                                    that.balancefragment.close()
                                    $.ajax({
                                        url: that.URL + "/postAuditLogs",
                                        type: 'POST',
                                        headers: {
                                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                        },
                                        contentType: 'application/json; charset=utf-8',
                                        dataType: 'json',
                                        data: JSON.stringify(nonopbalanceauditlogs),
                                        success: function (response) {
                                            // console.log("response", response);
                                            // MessageToast.show(sTextPayoutUpdated);
                                        },
                                        error: function (e) {
                                            console.log("e", e);
                                        }
                                    });
                                },
                                error: function (e) {
                                    console.log("error: " + e);
                                }
                            });
                        }
                    })
                // // Destroy the dialog for editing non-operated balance
                // that.byId("non-operated_balance_edit").destroy();
                // that.pErrorLogPopover = undefined;

            } else {
                MessageBox.warning("Mandatory fields should not be empty")
            }
            // var oView = this.getView();
            // var that = this;

            // // Load the fragment for non-operated balance
            // if (!that.pErrorLogPopover) {
            //     that.pErrorLogPopover = Fragment.load({
            //         id: oView.getId(),
            //         name: "payoutdev.view.non-operated_balance",
            //         controller: that
            //     }).then(function (oDialog) {
            //         oView.addDependent(oDialog);
            //         return oDialog;
            //     });
            // }

            // // Open the fragment dialog
            // that.pErrorLogPopover.then(function (oDialog) {
            //     oDialog.open();
            // });
        },

        /**
 * Handles the press event to delete a balance.
 *
 * @function
 * @private
 */
        onPressBalanceDelete: function () {
            // Get the ID of the balance to be deleted
            var deletebalance = this.balanceid;
            let payout = this.payoutID
            var that = this;
            sap.m.MessageBox.show("Do you want to delete this?",
                sap.m.MessageBox.Icon.QUESTION,
                "Confirmation",
                [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                function (oAction) {
                    if (oAction === sap.m.MessageBox.Action.YES) {

                        let oPayLoad = {
                            sMode: "DELETE",
                            sDescription: `Balance Adjustment details for Non-Operated Payout ID ${payout} have been deleted`,
                            sOldValue: deletebalance,
                            sNewValue: "N/A",
                        };

                        // Send AJAX request to delete the balance
                        $.ajax({
                            url: that.URL + `/nonopbal/delete?&NON_OP_BALANCE_ID='${deletebalance}'`,
                            type: 'DELETE',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
                            success: function (response) {
                                // Refresh the non-operated balance adjustment data
                                that.onLoadnonopBaladj();
                                // Show success message
                                MessageToast.show("Balance deleted successfully");

                                that.onPostAuditLogs(oPayLoad)
                            },
                            error: function (e) {
                                // Handle error if needed
                            }
                        });
                    }
                });
        },

        /**
         * Handles the upload action for balance data.
         *
         * @function
         * @private
         */
        onUploadBalance: function () {
            var that = this;
            var data = that.excelData;

            // Process data for upload
            data.forEach(element => {
                if (element.PAYOUT_BALANCE_DATE) {
                    var date = element.PAYOUT_BALANCE_DATE.toString();
                    var dataArray = date.split('/');
                    var format = dataArray[2] + '/' + dataArray[0] + '/' + dataArray[1];
                    element.PAYOUT_BALANCE_DATE = format.toString();
                } else {
                    element.PAYOUT_BALANCE_DATE = '';
                }

                if (element.PAYOUT_ID) {
                    element.PAYOUT_ID = this.payoutID;
                }
            });

            // Send AJAX request to upload balance data
            $.ajax({
                url: that.URL + "/nonopbal/post",
                type: 'POST',
                data: JSON.stringify(data),
                contentType: 'application/json',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                success: function (data) {
                    // Refresh the non-operated balance adjustment data
                    that.onLoadnonopBaladj();
                },
                error: function (e) {
                    console.log("error: " + e);
                }
            });

            // Destroy the upload balance dialog
            that.getView().byId("non-operated_balance_upload").destroy();
            that.pErrorLogPopover = undefined;

            var oView = this.getView();
            var that = this;
            if (!that.pErrorLogPopover) {
                that.pErrorLogPopover = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.non-operated_balance",
                    controller: that
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }

            // Open the fragment dialog
            that.pErrorLogPopover.then(function (oDialog) {
                oDialog.open();
            });
        },

        onPostAuditLogs: function (oPayLoad) {
            var that = this;
            let postauditlogs = [{
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": oPayLoad.sMode,
                "DESCRIPTION": oPayLoad.sDescription,
                "OLD_VALUE": oPayLoad.sOldValue,
                "NEW_VALUE": oPayLoad.sNewValue
            }
            ]

            $.ajax({
                url: that.URL + "/postAuditLogs",
                type: 'POST',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: 'application/json; charset=utf-8',
                dataType: 'json',
                data: JSON.stringify(postauditlogs),
                success: function (response) {
                    //  console.log("response", response);

                },
                error: function (e) {
                    // console.log("e", e);
                    console.log("e.res", e.responseText);
                    MessageBox.error(e.responseText);

                }
            });
        },

        onEditNonOp1: function () {
            if (this.payoutID) {
                let that = this;
                if (!that.nonopeditfragment) {
                    // Display a busy indicator to indicate loading
                    BusyIndicator.show(0);

                    // Asynchronous function to fetch data
                    setTimeout(function () {
                        // Hide the busy indicator
                        BusyIndicator.hide();
                        jQuery.ajax({
                            type: "GET",
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: "application/json",
                            url: that.URL + "/praJVBPNumber_cc_2022/" + that.company,
                            dataType: "json",
                            async: false,
                            success: function (data) {
                                // BusyIndicator.hide();
                                // Process the retrieved data and update the model
                                var oModelJVBPNUM = new JSONModel(data.data);
                                oModelJVBPNUM.setSizeLimit(500);
                                that.getView().setModel(oModelJVBPNUM, "oModelJVBPNUM");

                            },
                            error: function (e) {
                                //     BusyIndicator.hide()
                                console.log("error", e);
                            },
                        });


                        jQuery.ajax({
                            type: "GET",
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: "application/json",
                            url: that.URL + "/nonopcostcenters?compcode=" + that.company,
                            dataType: "json",
                            async: false,
                            success: function (data) {
                                // BusyIndicator.hide();
                                // Process the retrieved data and update the model
                                var oModelCostcenter = new JSONModel(data);
                                oModelCostcenter.setSizeLimit(500);
                                that.getView().setModel(oModelCostcenter, "oModelCostcenter");

                            },
                            error: function (e) {
                                // BusyIndicator.hide()
                                console.log("error", e);
                            },

                        });

                        that.nonopeditfragment = sap.ui.xmlfragment("payoutdev.view.non-operated_edit", that);
                        that.getView().addDependent(that.nonopeditfragment);
                        that.nonopeditfragment.open();
                    });
                } else {
                    this.nonopeditfragment.open();
                }

                // sap.ui.getCore().byId("BusinessPartner").setValue(this.uid);
            } else {
                MessageBox.warning("Please select the line item")
            }
        },

        onEditNonOp: function () {
            var that = this;
            if (that.payoutID) {
                BusyIndicator.show(0);

                // Asynchronous function to fetch data
                setTimeout(function () {
                    // Hide the busy indicator
                    BusyIndicator.hide();
                    jQuery.ajax({
                        type: "GET",
                        headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                        },
                        contentType: "application/json",
                        url: that.URL + "/praJVBPNumber_cc_2022/" + that.company,
                        dataType: "json",
                        async: false,
                        success: function (data) {
                            // BusyIndicator.hide();
                            // Process the retrieved data and update the model
                            var oModelJVBPNUM = new JSONModel(data.data);
                            oModelJVBPNUM.setSizeLimit(500);
                            that.getView().setModel(oModelJVBPNUM, "oModelJVBPNUM");

                        },
                        error: function (e) {
                            //     BusyIndicator.hide()
                            console.log("error", e);
                        },
                    });


                    jQuery.ajax({
                        type: "GET",
                        headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                        },
                        contentType: "application/json",
                        url: that.URL + "/nonopcostcenters?compcode=" + that.company,
                        dataType: "json",
                        async: false,
                        success: function (data) {
                            // BusyIndicator.hide();
                            // Process the retrieved data and update the model
                            var oModelCostcenter = new JSONModel(data);
                            oModelCostcenter.setSizeLimit(500);
                            that.getView().setModel(oModelCostcenter, "oModelCostcenter");

                        },
                        error: function (e) {
                            // BusyIndicator.hide()
                            console.log("error", e);
                        },

                    });
                });
                var oView = this.getView();

                // Check if the popover dialog fragment has been loaded
                if (!that.pErrorLogPopover) {
                    // Load the popover dialog fragment asynchronously
                    that.pErrorLogPopover = Fragment.load({
                        id: oView.getId(),
                        name: "payoutdev.view.non-operated_edit", // Fragment name to load
                        controller: that // Controller instance to be used in the fragment
                    }).then(function (oDialog) {
                        // Once the fragment is loaded, add it as a dependent to the view
                        oView.addDependent(oDialog);
                        return oDialog; // Return the loaded dialog
                    });
                }

                // After loading the fragment, open the dialog
                that.pErrorLogPopover.then(function (oDialog) {
                    oDialog.open(); // Open the dialog
                });
            } else {
                MessageBox.warning("Please select the line item")
            }
        },

        onCancelNonopedit: function () {
            // this.nonopeditfragment.close();
            // Destroy the upload control after upload
            // this.byId("non-operated_edit").destroy();
            // this.pErrorLogPopover = undefined;
            if (this.pErrorLogPopover) {
                this.pErrorLogPopover.then(function (oDialog) {
                    oDialog.close(); // Close the dialog
                    oDialog.destroy(); // Destroy the dialog
                });

                this.pErrorLogPopover = undefined; // Reset the fragment reference
            }

        },

        onSaveNonopedit: function (oEvent) {
            let that = this;
            let payout = that.getView().byId("idPayoutIDf").getValue()
            let formData = {
                "requestBody": {
                    COMPANY: that.getView().byId("getcompanycodeedit").getSelectedKey(),
                    COST_CENTER: that.getView().byId("idCostcenterfedit").getSelectedKey(),
                    DESCRIPTION: that.getView().byId("idDescfedit").getValue(),
                    API_NUMBER: that.getView().byId("idAPIfedit").getValue(),
                    OPERATOR_CODE: that.getView().byId("jvbpnumberedit").getSelectedKey(),
                    OPERATOR_NAME: that.getView().byId("idOperatorNamefedit").getValue(),
                    STATEMENT_DATE: that.getView().byId("statmentdateedit").getValue(),
                    START_DATE: that.getView().byId("idBeginfedit").getValue(),
                    END_DATE: that.getView().byId("idEndfedit").getValue(),
                    STATUS: that.getView().byId("idStatusfedit").getSelectedKey(),
                    PAYOUT_BASIS: that.getView().byId("idPayoutBasisfedit").getSelectedKey(),
                    TYPE: that.getView().byId("idTypefedit").getSelectedKey(),
                    REASON: that.getView().byId("idReasonfedit").getValue(),
                    COMMENTS: that.getView().byId("idCommentsedit").getValue(),
                    INTERNAL_COMMENTS: that.getView().byId("idICommentsedit").getValue(),
                    NON_OP_AFE_ID: that.getView().byId("ideditafe").getValue(),
                    NON_OP_AFE_DESCRIPTION: that.getView().byId("ideditafedesc").getValue()
                },
                "condition": {
                    NON_OP_ID: that.nonopid
                }
            };
            //  console.log("formData", that.lineitem.company);
            let posteditauditlogs = [
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} Company has been updated`,
                    "OLD_VALUE": that.lineitem.company,
                    "NEW_VALUE": formData.requestBody.COMPANY
                }, {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} Cost Center has been updated`,
                    "OLD_VALUE": that.lineitem.CostCenter,
                    "NEW_VALUE": formData.requestBody.COST_CENTER
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} Description has been updated`,
                    "OLD_VALUE": that.lineitem.desc,
                    "NEW_VALUE": formData.requestBody.DESCRIPTION
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} API Number has been updated`,
                    "OLD_VALUE": that.lineitem.APInum,
                    "NEW_VALUE": formData.requestBody.API_NUMBER
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} Operator has been updated`,
                    "OLD_VALUE": that.lineitem.Partn,
                    "NEW_VALUE": formData.requestBody.OPERATOR_CODE
                },


                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} Statement Date has been updated`,
                    "OLD_VALUE": that.lineitem.statementdate,
                    "NEW_VALUE": formData.requestBody.STATEMENT_DATE
                }, {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} Start Date has been updated`,
                    "OLD_VALUE": that.lineitem.sdate,
                    "NEW_VALUE": formData.requestBody.START_DATE
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} End Date has been updated`,
                    "OLD_VALUE": that.lineitem.edate,
                    "NEW_VALUE": formData.requestBody.END_DATE
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} Status has been updated`,
                    "OLD_VALUE": that.lineitem.status,
                    "NEW_VALUE": formData.requestBody.STATUS
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} Payout Basis has been updated`,
                    "OLD_VALUE": that.lineitem.pbasis,
                    "NEW_VALUE": formData.requestBody.PAYOUT_BASIS
                },

                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} Payout Type has been updated`,
                    "OLD_VALUE": that.lineitem.PAYOUT_TYPE,
                    "NEW_VALUE": formData.requestBody.TYPE
                }, {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} Reason has been updated`,
                    "OLD_VALUE": that.lineitem.reason,
                    "NEW_VALUE": formData.requestBody.REASON
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} Comments have been updated`,
                    "OLD_VALUE": that.lineitem.comments,
                    "NEW_VALUE": formData.requestBody.COMMENTS
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} Internal comments have been updated`,
                    "OLD_VALUE": that.lineitem.icomments,
                    "NEW_VALUE": formData.requestBody.INTERNAL_COMMENTS
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} AFE ID have been updated`,
                    "OLD_VALUE": that.lineitem.NON_OP_AFE_ID,
                    "NEW_VALUE": formData.requestBody.NON_OP_AFE_ID
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Non-operated Payout ID ${payout} AFE have been updated`,
                    "OLD_VALUE": that.lineitem.NON_OP_AFE_DESCRIPTION,
                    "NEW_VALUE": formData.requestBody.NON_OP_AFE_DESCRIPTION
                },
            ]

            posteditauditlogs = posteditauditlogs.filter(log => log.OLD_VALUE !== log.NEW_VALUE);

            // console.log(posteditauditlogs);
            // Display confirmation dialog
            sap.m.MessageBox.show("Do you want to update the data?",
                sap.m.MessageBox.Icon.QUESTION,
                "Confirmation",
                [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                function (oAction) {
                    if (oAction === sap.m.MessageBox.Action.YES) {
                        // Perform AJAX call to update payout details
                        $.ajax({
                            url: that.URL + "/nonopupdate",
                            type: 'PUT',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
                            data: JSON.stringify(formData),
                            success: function (response) {
                                that.onLoadNonopDisplay();

                                $.ajax({
                                    url: that.URL + "/postAuditLogs",
                                    type: 'POST',
                                    headers: {
                                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                    },
                                    contentType: 'application/json; charset=utf-8',
                                    dataType: 'json',
                                    data: JSON.stringify(posteditauditlogs),
                                    success: function (response) {
                                        // console.log("response", response);
                                        // MessageToast.show(sTextPayoutUpdated);
                                    },
                                    error: function (e) {
                                        console.log("e", e);
                                    }
                                });
                            },
                            error: function (e) {
                            }
                        });
                        if (that.pErrorLogPopover) {
                            that.pErrorLogPopover.then(function (oDialog) {
                                oDialog.close(); // Close the dialog
                                oDialog.destroy(); // Destroy the dialog
                            });

                            that.pErrorLogPopover = undefined; // Reset the fragment reference
                        }
                    }
                });

        },

        handleSortButtonPressed: function () {
            this.getViewSettingsDialog("payoutdev.fragments.sorting.NonOpHeaderDialog")
                .then(function (oViewSettingsDialog) {
                    oViewSettingsDialog.open();
                });
        },


        getViewSettingsDialog: function (sDialogFragmentName) {
            var pDialog = this._mViewSettingsDialogs[sDialogFragmentName];

            if (!pDialog) {
                pDialog = Fragment.load({
                    id: this.getView().getId(),
                    name: sDialogFragmentName,
                    controller: this
                }).then(function (oDialog) {
                    if (Device.system.desktop) {
                        oDialog.addStyleClass("sapUiSizeCompact");
                    }
                    return oDialog;
                });
                this._mViewSettingsDialogs[sDialogFragmentName] = pDialog;
            }
            return pDialog;
        },

        handleSortDialogConfirm: function (oEvent) {
            var oTable = this.byId("idProductsTable"),
                mParams = oEvent.getParameters(),
                oBinding = oTable.getBinding("rows"),
                sPath,
                bDescending,
                aSorters = [];

            sPath = mParams.sortItem.getKey();
            bDescending = mParams.sortDescending;
            aSorters.push(new Sorter(sPath, bDescending));

            // apply the selected sort and group settings
            oBinding.sort(aSorters);
        },

        onPressCompanyCode: function (oEvent) {
            var oView = this.getView();
            this._sInputId = oEvent.getSource().getId();

            // create value help dialog
            if (!this._pValueHelpDialogCC) {
                this._pValueHelpDialogCC = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.companycodelist",
                    controller: this
                }).then(function (oValueHelpDialog) {
                    oView.addDependent(oValueHelpDialog);
                    return oValueHelpDialog;
                });
            }

            // open value help dialog
            this._pValueHelpDialogCC.then(function (oValueHelpDialog) {
                oValueHelpDialog.open();
            });
        },

        onPayoutAddCompanyChange: function (oEvent) {
            var that = this;

            // Get the selected company code
            // let companycode = that.byId("addPayoutCompanySelect").getSelectedKey();
            var companycode = oEvent.getParameters().selectedItem.getTitle();
            var companycodename = oEvent.getParameters().selectedItem.getInfo();
            that.companycode = companycode;
            that.companycodename = companycodename;
            // Show BusyIndicator during the asynchronous operation
            BusyIndicator.show(0);

            // Simulate an asynchronous operation with a timeout
            setTimeout(function () {
                // Hide BusyIndicator after the timeout
                BusyIndicator.hide();
                // Make an AJAX call to retrieve venture data based on the selected company code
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
                        that.byId("getcompanycode").setValue(companycode);
                        // Set the retrieved data to the model and reset value states
                        var oModelPayoutVenture = new JSONModel(data);
                        oModelPayoutVenture.setSizeLimit(500);
                        that.getView().setModel(oModelPayoutVenture, "oModelPayoutVenture");
                        // that.byId("expenseventure").setValueState("None");
                        // that.byId("Revenueventure").setValueState("None");

                        // that.byId("expensevenutelist").setValue("");
                        // that.byId("revenuevenutelist").setValue("");

                        // Clear associated data models
                        let cleardata = [];
                        var oModelCost = new JSONModel(cleardata);
                        that.getView().setModel(oModelCost, "oModelCost");
                        var oModelCostRevenue = new JSONModel(cleardata);
                        that.getView().setModel(oModelCostRevenue, "oModelCostRevenue");
                    },
                    error: function (e) {
                        // Handle error if needed
                    },
                });
            });
        },

        _handleValueHelpSearchCC: function (oEvent) {
            var sValue = oEvent.getParameter("value");
            var oFilter2 = new Filter("CompanyCode", FilterOperator.Contains, sValue)
            var oFilter1 = new Filter("CompanyCodeName", FilterOperator.Contains, sValue);
            var oFilter = new Filter({
                filters: [oFilter1, oFilter2]
            });

            oEvent.getSource().getBinding("items").filter(oFilter, true);
        },

        onExcelDownload: function () {
            var oTable = this.byId("idProductsTable");

        var oBinding = oTable.getBinding();

        // Extract all data from the binding
        var aData = oBinding.getContexts().map(function (oContext) {
          return oContext.getObject();
        });
        
            if (!aData || aData.length === 0) {
                sap.m.MessageToast.show("No data available for download.");
                return;
            }
        
            // Transform data if needed
            let newData = aData.map((r) => ({
                Payout_ID: r.PAYOUT_ID,
Company_Code: r.COMPANY,
Cost_Center: r.COST_CENTER,
Description: r.DESCRIPTION,
API_Number: r.API_NUMBER,
Operator_Code: r.OPERATOR_CODE,
Operator_Name: r.OPERATOR_NAME,
AFE_ID: r.NON_OP_AFE_ID,
AFE_Description: r.NON_OP_AFE_DESCRIPTION,
Status: r.STATUS,
Payout_Basis: r.PAYOUT_BASIS,
Type: r.TYPE,
Reason: r.REASON,
Start_Date: r.BEGIN_DATE_FORMAT,
End_Date: r.END_DATE_FORMAT,
Statement_Date: r.STATEMENT_DATE_FORMAT,
Comments: r.COMMENTS,
Internal_Comments: r.INTERNAL_COMMENTS,
            }));
        
            // Prompt user to confirm download
            sap.m.MessageBox.show(
                "Do you want to download the data?",
                sap.m.MessageBox.Icon.QUESTION,
                "Confirmation",
                [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                function (oAction) {
                    if (oAction === sap.m.MessageBox.Action.YES) {
                        var workBook = XLSX.utils.book_new();
                        var workSheet = XLSX.utils.json_to_sheet(newData);
        
                        // Append worksheet to workbook
                        XLSX.utils.book_append_sheet(workBook, workSheet, "Non-Operated Payout");
        
                        var sFilename = "Non-Operated Payout.xlsx";
                        XLSX.writeFile(workBook, sFilename);
                    }
                }
            );
        
        }
        

    });
});