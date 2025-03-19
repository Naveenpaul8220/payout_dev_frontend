sap.ui.define([
    'sap/ui/core/mvc/Controller',
    'sap/ui/model/json/JSONModel',
    'sap/ui/core/library',
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    'sap/m/MessageBox',
    "sap/ui/core/BusyIndicator",
    "payoutdev/model/formatter",
    'sap/ui/Device',
    'sap/ui/model/Sorter',
], function (Controller, JSONModel, coreLibrary, Filter, FilterOperator, Fragment, MessageToast, MessageBox, BusyIndicator, formatter, Device, Sorter) {
    "use strict";
    var ValueState = coreLibrary.ValueState;

    return Controller.extend("payoutdev.controller.payout", {
        formatter: formatter,

        /**
         * onInit Function
         *
         * Initializes the controller when the view is instantiated.
         *
         * @function
         * @private
         */
        onInit: function () {
            this.oGlobalModelColAdj = this.getOwnerComponent().getModel("oGlobalModelColAdj");
            // Store reference to 'this' for use in callback functions
            var that = this;
            that.CurrentPage = 0;
            that.PageSize = 100; // Assuming each page contains 100 records
            // Get the resource bundle for internationalization
            that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();

            // Set up a global model and attach it to the view
            this.globalModel = this.getOwnerComponent().getModel("globalModel");
            var oModel = new JSONModel(this.globalModel);
            oModel.setSizeLimit(500);
            this.getView().setModel(oModel, "oModel");

            // Set the URL from the global model
            that.URL = that.globalModel.URL;
            var localModel = new JSONModel();
            that.getView().setModel(localModel, "localModel");
            // Call functions to load data and handle payout addition
            that.onLoadData();
            that.onPayoutadd();
            that.onLoadCompanyCode();

            // var oView = this.getView();

            // 		Fragment.load({
            // 			id: this.getView().getId(),
            // 			name: "payoutdev.fragments",
            // 			controller: this
            // 		}).then(function(oMenu) {
            // 			oView.addDependent(oMenu);
            // 			return oMenu;
            // 		});

            // Keeps reference to any of the created sap.m.ViewSettingsDialog-s in this sample
            this._mViewSettingsDialogs = {};

            // this.mGroupFunctions = {
            // 	SupplierName: function(oContext) {
            // 		var name = oContext.getProperty("EXPENSE_VENTURE");
            //         console.log("name", name);
            // 		return {
            // 			key: name,
            // 			text: name
            // 		};
            // 	}
            // };

            // console.log("this.mGroupFunctions", this.mGroupFunctions);
        },

        /**
         * onPayoutadd Function
         *
         * Fetches payout data through an AJAX request, processes and formats the data, and updates the model for the view.
         *
         * @function
         * @private
         */
        onPayoutadd: function () {
            // Reference to the current context
            var that = this;

            // Get resource bundle texts
            var sTextShowing = that.oResourceBundle.getText("Showing");
            var sTextACT = that.oResourceBundle.getText("ACT");
            var sTextActive = that.oResourceBundle.getText("Active");
            var sTextINACT = that.oResourceBundle.getText("INACT");
            var sTextInactive = that.oResourceBundle.getText("Inactive");
            var sTextPEND = that.oResourceBundle.getText("PEND");
            var sTextPendingReview = that.oResourceBundle.getText("PendingReview");
            var sTextPO = that.oResourceBundle.getText("PO");
            var sTextPaidOut = that.oResourceBundle.getText("PaidOut");

            // Show busy indicator
            BusyIndicator.show(0);

            // Simulate asynchronous operation with setTimeout
            //setTimeout(function () {
            // Hide busy indicator


            // Make an AJAX request to fetch payout data
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                // url: that.URL + "/postdisplay",
                url: that.URL + `/postdisplay_re/${that.CurrentPage}`,
                dataType: "json",
                async: false,
                success: function (data) {
                    BusyIndicator.hide();
                    // Process and format the data
                    that.globalModel.PayoutTableData = data;
                    that.globalModel.PayoutTableDataCount = data.total_records;

                    // Date formatting logic
                    that.globalModel.PayoutTableData.data.forEach(element => {
                        if (element.BEGIN_DATE) {
                            var date = element.BEGIN_DATE.toString();
                            var dataArray = date.split('-');
                            var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                            element.BEGIN_DATE_FORMAT = format.toString();
                        } else {
                            element.BEGIN_DATE_FORMAT = '';
                        }

                        if (element.END_DATE) {
                            var date = element.END_DATE.toString();
                            var dataArray = date.split('-');
                            var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                            element.END_DATE_FORMAT = format.toString();
                        } else {
                            element.END_DATE_FORMAT = '';
                        }
                        if (element.CREATED_DATE) {
                            // var date = element.CREATED_DATE.toString();
                            // var dataArray = date.split('');
                            // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                            const responseDate = new Date(element.CREATED_DATE.toString());
                            element.CREATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                        } else {
                            element.CREATED_DATE_FORMAT = '';
                        }
                        if (element.UPDATED_DATE) {
                            // var date = element.UPDATED_DATE.toString();
                            const responseDate = new Date(element.UPDATED_DATE.toString());
                            // var dataArray = date.split('');
                            // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                            element.UPDATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                        } else {
                            element.UPDATED_DATE_FORMAT = '';
                        }
                    });

                    // Status mapping
                    data.data.map(element => {
                        if (element.STATUS === sTextACT) {
                            element.STATUS = sTextActive;
                        } else if (element.STATUS === sTextINACT) {
                            element.STATUS = sTextInactive;
                        } else if (element.STATUS === sTextPEND) {
                            element.STATUS = sTextPendingReview;
                        } else if (element.STATUS === sTextPO) {
                            element.STATUS = sTextPaidOut;
                        }
                    });

                    // Calculate the next PAYOUT_ID value
                    let highest = that.globalModel.PayoutTableData.data.reduce((max, shot) => {
                        return shot.PAYOUT_ID >= max.PAYOUT_ID ? shot : max;
                    });
                    let highestValue = Number(highest.PAYOUT_ID);
                    that.globalModel.PayoutID = String(highestValue + 1).padStart(7, '0');

                    // Set the processed data to the global model
                    var oModelPayout = new JSONModel(data);
                    oModelPayout.setSizeLimit(9999999);
                    that.getView().setModel(oModelPayout, "oModelPayout");

                    // Update the showing count in the UI
                    var count = that.byId("idTablePayout").getBinding("rows").getLength();
                    var startRecord = that.CurrentPage + 1;
					var endRecord = that.CurrentPage + data.data.length;
                    var id = that.byId("idset").setText(sTextShowing + startRecord + " to " + endRecord + "/" + that.globalModel.PayoutTableDataCount);
                    // var id = that.byId("idset").setText(that.CurrentPage + 1 + " to " + count + " of Total Records: " + that.globalModel.PayoutTableDataCount);

                    that.calColLength(data);
                },
                error: function (e) {
                    console.log("error", e);
                }
            });
        },

        calColLength: function(data){
            var data = data.data
            function calculateMaxLength(data, key) {
                let maxLength = 0;
                data.forEach(item => {
                    if (item[key]) {
                        maxLength = Math.max(maxLength, item[key].toString().length);
                    }
                });
                return maxLength;
            }
            
            var maxLengthPAYOUT_ID = calculateMaxLength(data, "PAYOUT_ID");
            var columnWidthPAYOUT_ID = (maxLengthPAYOUT_ID + 1)  * 10 + "px";

            var maxLengthEXPENSE_VENTURE = calculateMaxLength(data, "EXPENSE_VENTURE");
            var columnWidthEXPENSE_VENTURE = (maxLengthEXPENSE_VENTURE + 1)  * 10 + "px";

            var colAdjWidthData = [{
                "columnWidthPAYOUT_ID": columnWidthPAYOUT_ID,
                "columnWidthEXPENSE_VENTURE": columnWidthEXPENSE_VENTURE
            }]

            this.oGlobalModelColAdj.setProperty("/ColAdjPD",colAdjWidthData); 
        },

        onRefresh: function () {
            this.CurrentPage = 0
            this.onPayoutadd();
            var oTable = this.getView().byId("idTablePayout");
            oTable.clearSelection();
        },

        handleSortButtonPressed: function () {
            this.getViewSettingsDialog("payoutdev.fragments.SortDialog")
                .then(function (oViewSettingsDialog) {
                    oViewSettingsDialog.open();
                });
        },

        handleGroupButtonPressed: function () {
            this.getViewSettingsDialog("payoutdev.fragments.GroupDialog")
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
            var oTable = this.byId("idTablePayout"),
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

        handleGroupDialogConfirm: function (oEvent) {
            var oTable = this.byId("idTablePayout"),
                mParams = oEvent.getParameters(),
                oBinding = oTable.getBinding("rows"),
                sPath,
                bDescending,
                vGroup,
                aGroups = [];

            // Define the group functions
            var mGroupFunctions = {
                EXPENSE_VENTURE: function (oContext) {  // Change key to EXPENSE_VENTURE
                    var name = oContext.getProperty("EXPENSE_VENTURE");
                    return {
                        key: name,
                        text: name
                    };
                },
                BEGIN_DATE: function (oContext) {  // Change key to EXPENSE_VENTURE
                    var name = oContext.getProperty("BEGIN_DATE");
                    let namearray = name.split("-")
                    name = namearray[1] + "/" + namearray[2] + "/" + namearray[0]
                    return {
                        key: name,
                        text: name
                    };
                },
                CREATED_BY: function (oContext) {  // Change key to EXPENSE_VENTURE
                    var name = oContext.getProperty("CREATED_BY");
                    return {
                        key: name,
                        text: name
                    };
                },
            };

            // Use the group functions for sorting
            if (mParams.groupItem) {
                sPath = mParams.groupItem.getKey();
                bDescending = mParams.groupDescending;
                vGroup = mGroupFunctions[sPath];  // Use the updated key

                // If the group function exists, apply the sorting
                if (vGroup) {
                    aGroups.push(new Sorter(sPath, bDescending, vGroup));
                    oBinding.sort(aGroups);
                } else {
                    console.warn("No group function found for path:", sPath);
                }
            } else if (this.groupReset) {
                oBinding.sort();
                this.groupReset = false;
            }
        },

        resetGroupDialog: function (oEvent) {
            this.groupReset = true;
        },

        onSearchPayoutID: function (oEvent) {

            var sTextShowing = this.oResourceBundle.getText("Showing");
            // // add filter for search
            // var aFilters = [];
            // var sQuery = oEvent.getSource().getValue();
            // if (sQuery && sQuery.length > 0) {
            //     var filter = new Filter("PAYOUT_ID", FilterOperator.Contains, sQuery);
            //     aFilters.push(filter);
            // }

            // // update list binding
            // var oList = this.byId("idTablePayout");
            // var oBinding = oList.getBinding("items");
            // oBinding.filter(aFilters, "Application");
            // add filter for search
            var aFilters = [];
            var sQuery = oEvent.getSource().getValue();
            this.sQuery = sQuery
            if (sQuery && sQuery.length > 0) {
                // Create filters for each column you want to search
                var aColumnFilters = [
                    new sap.ui.model.Filter("PAYOUT_ID", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("COMPANY_CODE", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("EXPENSE_VENTURE", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("REVENUE_VENTURE", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("STATUS", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("PAYOUT_TYPE", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("BEGIN_DATE_FORMAT", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("END_DATE_FORMAT", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("CREATED_BY", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("CREATED_DATE_FORMAT", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("UPDATED_BY", sap.ui.model.FilterOperator.Contains, sQuery),
                    new sap.ui.model.Filter("UPDATED_DATE_FORMAT", sap.ui.model.FilterOperator.Contains, sQuery)
                    // Add more filters for additional columns as needed
                ];

                // Combine the filters with an OR operator
                var oCombinedFilter = new sap.ui.model.Filter({
                    filters: aColumnFilters,
                    and: false
                });

                aFilters.push(oCombinedFilter);
            } else {
                this.onPayoutadd();
            }

            // Update list binding
            var oList = this.byId("idTablePayout");
            var oBinding = oList.getBinding("rows");
            oBinding.filter(aFilters, "Application");
            var count = this.byId("idTablePayout").getBinding("rows").getLength();
            // this.byId("idset").setText(sTextShowing + count + "/" + this.globalModel.PayoutTableDataCount);
            let that=this;
            var startRecord = that.CurrentPage + 1;
                    var id = that.byId("idset").setText(sTextShowing + startRecord + " to " + count + "/" + that.globalModel.PayoutTableDataCount);
        },

        /**
         * Exports the Upload Templete to an Excel file.
         *
         * @function
         * @private
         */
        onPressTemplete: function () {
            let newData = [];
            let rowDataJson = {
                Payout_ID: "",
                Company: "",
                Expense_Venture: "",
                Revenue_Venture: "",
                Expense_Cost_Center: "",
                Revenue_Cost_Center: "",
                Status: "",
                Type: "",
                Country: "",
                JOA: "",
                State: "",
                County: "",
                Start_Date: "", // Date field
                End_Date: "",   // Date field
                Comments: ""
            };
            newData.push(rowDataJson);

            // Create a JSON model with the retrieved data
            var aDataModel = new sap.ui.model.json.JSONModel(newData);
            this.getView().setModel(aDataModel, "myData");

            // Get the data from the model
            var myDataModel = this.getView().getModel("myData");
            var payoutheader = myDataModel.getProperty("/");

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
                        var workSheet = XLSX.utils.json_to_sheet(payoutheader);

                        // Specify column types
                        workSheet["!cols"] = [
                            { wch: 15 }, // Payout_ID: Set width of the column
                            { wch: 15 }, // Company
                            { wch: 15 }, // Expense_Venture
                            { wch: 15 }, // Revenue_Venture
                            { wch: 20 }, // Expense_Cost_Center
                            { wch: 20 }, // Revenue_Cost_Center
                            { wch: 15 }, // Status
                            { wch: 15 }, // Type
                            { wch: 15 }, // Country
                            { wch: 15 }, // JOA
                            { wch: 15 }, // State
                            { wch: 15 }, // County
                            { wch: 15 }, // Start_Date
                            { wch: 15 }, // End_Date
                            { wch: 30 }  // Comments
                        ];

                        // Set cell types (optional, but recommended)
                        workSheet["!merges"] = [];
                        XLSX.utils.book_append_sheet(workBook, workSheet, "Operated Payout Header");
                        var sFilename = "Payout Import Template.xlsx";
                        XLSX.writeFile(workBook, sFilename);
                    }
                }
            );
            return;
        },

        onBulkUpload: function () {
            // Destroy the dialog fragment
            this.byId("operated-payout_import").destroy();
            // Reset the popover dialog
            this.pErrorLogPopover = undefined;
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
            if (!that.pErrorLogPopover) {
                // Load the fragment for importing data
                that.pErrorLogPopover = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.operated-payout_import",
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

            let localModelempty = [];
            var localModel = new JSONModel(localModelempty);
            that.getView().setModel(localModel, "localModel");
        },

        /**
* Handles the event of uploading a file.
*
* @function
* @private
* @param {object} e - Event object containing information about the uploaded files.
*/
        onUploadFile: function (e) {
            // Call the _import function passing the uploaded file as a parameter
            this._import(e.getParameter("files") && e.getParameter("files")[0]);
        },

        /**
 * Reads data from an Excel file and converts it into an object format.
 *
 * @function
 * @public
 * @param {File} file - The Excel file to import.
 */
        _import: function (file) {
            var that = this; // Store reference to the current context
            var excelData = {}; // Object to store the Excel data

            // Check if the file exists and FileReader is supported
            if (file && window.FileReader) {
                var reader = new FileReader(); // Create a new FileReader object

                // Event handler for when the FileReader finishes loading the file
                reader.onload = function (e) {
                    var data = e.target.result; // Get the file data
                    var workbook = XLSX.read(data, { type: 'binary' }); // Read the workbook from the file data

                    // Iterate through each sheet in the workbook
                    workbook.SheetNames.forEach(function (sheetName) {
                        // Convert each sheet into an array of objects
                        excelData = XLSX.utils.sheet_to_row_object_array(workbook.Sheets[sheetName], { raw: false });
                        excelData.forEach((element) => {
                            if (element.Start_Date) {
                                var inputDateStr = element.Start_Date;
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

                                element.Start_Date = monthfull + "/" + dayfull + "/" + year;
                            }
                            if (element.End_Date) {
                                var inputDateStr = element.End_Date;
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

                                element.End_Date = monthfull + "/" + dayfull + "/" + year;
                            }
                        })
                    });

                    // Set the imported data to the local model
                    // that.localModel.setData({
                    //     items: excelData
                    // });
                    var localModel = new JSONModel(excelData);
                    localModel.setSizeLimit(50000);
                    that.getView().setModel(localModel, "localModel");
                    // Refresh the local model to update the view
                    // that.localModel.refresh(true);
                };

                // Event handler for FileReader errors
                reader.onerror = function (ex) {
                    console.error(ex); // Log the error
                };

                // Read the file as binary string
                reader.readAsBinaryString(file);
            }
        },

        /**
 * Closes the dialog fragment for importing data.
 *
 * @function
 * @private
 */
        onCloseErrorLogPopover: function () {
            // Destroy the dialog fragment
            this.byId("operated-payout_import").destroy();
            // Reset the popover dialog
            this.pErrorLogPopover = undefined;
        },

        onBalanceImport: function () {
            let newData = [];
            let rowDataJson = {
                PAYOUT_ID: "",
                PROVISION_GROUP: "",
                ADJUSTMENT_REASON_CODE: "",
                ADJUSTMENT_DATE: "",
                DESCRIPTION: "",
                ADJUSTMENT_AMOUNT: ""
            };
            newData.push(rowDataJson);

            // Create a JSON model with the retrieved data
            var aDataModel = new sap.ui.model.json.JSONModel(newData);
            this.getView().setModel(aDataModel, "myData");

            // Get the data from the model
            var myDataModel = this.getView().getModel("myData");
            var payoutheader = myDataModel.getProperty("/");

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
                        var workSheet = XLSX.utils.json_to_sheet(payoutheader);

                        // Specify column types
                        workSheet["!cols"] = [
                            // { wch: 15 }, // Payout_ID: Set width of the column
                            { wch: 20 }, // Provision_Group_ID
                            { wch: 20 }, // Adjustment_Reason_Code
                            { wch: 20 }, // Balance_Adjustment_Date
                            { wch: 20 }, // Description
                            { wch: 20 }, // ADJUSTMENT_AMOUNT
                        ];

                        // Set cell types (optional, but recommended)
                        workSheet["!merges"] = [];
                        XLSX.utils.book_append_sheet(workBook, workSheet, "Balance Adjustment");
                        var sFilename = "Balance Adjustment.xlsx";
                        XLSX.writeFile(workBook, sFilename);
                    }
                }
            );
            return;
        },

        /**
* Handles the event of uploading a file.
*
* @function
* @private
* @param {object} e - Event object containing information about the uploaded files.
*/
        //             onUploadFileBalance: function (e) {
        //                 // Call the _import function passing the uploaded file as a parameter
        //                 this._importBalance(e.getParameter("files") && e.getParameter("files")[0]);
        //             },

        //                     /**
        //              * Reads data from an Excel file and converts it into an object format.
        //              *
        //              * @function
        //              * @public
        //              * @param {File} file - The Excel file to import.
        //              */
        //             _importBalance: function (file) {
        //                 var that = this; // Store reference to the current context
        //                 var excelData = {}; // Object to store the Excel data

        //                 // Check if the file exists and FileReader is supported
        //                 if (file && window.FileReader) {
        //                     var reader = new FileReader(); // Create a new FileReader object

        //                     // Event handler for when the FileReader finishes loading the file
        //                     reader.onload = function (e) {
        //                         var data = e.target.result; // Get the file data
        //                         var workbook = XLSX.read(data, { type: 'binary' }); // Read the workbook from the file data

        //                         // Iterate through each sheet in the workbook
        //                         workbook.SheetNames.forEach(function (sheetName) {
        //                             // Convert each sheet into an array of objects
        //                             excelData = XLSX.utils.sheet_to_row_object_array(workbook.Sheets[sheetName], { raw: false });
        //                             excelData.forEach((element) =>{
        //                                 if (element.ADJUSTMENT_DATE) {
        //                                     var inputDateStr = element.ADJUSTMENT_DATE;
        //                                     var parts = inputDateStr.split('/');
        //                                     // Convert the two-digit year to a number
        //                                     var year = parseInt(parts[2]);

        //                                     // If year is less than 50, assume it's in the 21st century (2000-2049), otherwise, assume it's in the 20th century (1950-1999)
        //                                     if (year < 80) {
        //                                         year += 2000; // Add 2000 to convert to 21st century
        //                                     } else {
        //                                         year += 1900; // Add 1900 to convert to 20th century
        //                                     }

        //                                     var month = parts[0].length;
        //                                     if (month == 1) {
        //                                         var monthfull = "0" + parts[0]
        //                                     } else {
        //                                         var monthfull = parts[0]
        //                                     }
        //                                     var day = parts[1].length;
        //                                     if (day == 1) {
        //                                         var dayfull = "0" + parts[1]
        //                                     } else {
        //                                         var dayfull = parts[1]
        //                                     }

        //             element.ADJUSTMENT_DATE = monthfull + "/" + dayfull + "/" + year;
        //                                 }
        //                             })
        //                         });

        //                         // Set the imported data to the local model
        //                         // that.localModel.setData({
        //                         //     items: excelData
        //                         // });
        //                         // that.globalModel.LoadBaladj = excelData;
        //                         that.excelData = excelData;
        //                         var localModel = new JSONModel(excelData);
        //                         localModel.setSizeLimit(50000);
        //                         that.getView().setModel(localModel, "localModel");
        // //             console.log("that.globalModel.LoadBaladj", that.globalModel.LoadBaladj);
        // //             // Refresh the model to reflect the changes
        // // that.getView().getModel("oModel").refresh();
        //                         // Refresh the local model to update the view
        //                         // that.localModel.refresh(true);
        //                         if (excelData.length != 0) {
        //                             sap.m.MessageBox.show("Can we save the uploaded data?",
        //                                 sap.m.MessageBox.Icon.QUESTION,
        //                                 "Confirmation",
        //                                 [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
        //                                 function (oAction) {
        //                                     if (oAction === sap.m.MessageBox.Action.YES) {
        //                                         that.onAddLineItemBulk();
        //                                     }
        //                                 })
        //                     };
        //                 }
        //                     // Event handler for FileReader errors
        //                     reader.onerror = function (ex) {
        //                         console.error(ex); // Log the error
        //                     };

        //                     // Read the file as binary string
        //                     reader.readAsBinaryString(file);
        //                 }
        //             },

        //             onAddLineItemBulk: function(){

        //                 var that = this;
        //                 var data = that.excelData;

        // // Process data for upload
        // data.forEach(element => {
        //     if (element.ADJUSTMENT_DATE) {
        //         var date = element.ADJUSTMENT_DATE.toString();
        //         var dataArray = date.split('/');
        //         var format = dataArray[2] + '-' + dataArray[0] + '-' + dataArray[1];
        //         element.ADJUSTMENT_DATE = format.toString();
        //     } else {
        //         element.ADJUSTMENT_DATE = '';
        //     }

        //     if (element.PAYOUT_ID) {
        //         element.PAYOUT_ID = that.globalModel.payoutID_Provision;
        //     }
        // });
        // // console.log("oEve", data);

        // let oPayLoad ={
        //     sMode :"NEW",
        //     sDescription : `For the Payout ID: ${that.globalModel.PayoutProvison} the Balance Adjustment has been Created.`,
        //    sOldValue : "N/A",
        //    sNewValue :"N/A",
        //    };


        // $.ajax({
        //     url: that.URL + `/postBalanceAdjustmentNew?CREATED_BY=${that.globalModel.userinfoo}`,
        //     type: 'POST',
        //     headers: {
        //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //     },
        //     data: JSON.stringify(data),
        //     contentType: 'application/json; charset=utf-8',
        //     success: function (data) {
        //         that.onLoadpayoutBaladj();
        //         let excelData = [];
        //         var localModel = new JSONModel(excelData);
        //         that.getView().setModel(localModel, "localModel");
        //          that.onPostAuditLogs(oPayLoad)
        //     },
        //     error: function (e) {
        //         console.log("error", e);
        //     }
        // });
        //             },

        onPressBalanceSwitch: function (oEvent) {

            // Get the state of the switch
            var state = this.byId("Balanceswitch").getState();
            console.log("state", state);
            // Toggle between revenue and expense cost centers
            if (state === true) {
                this.byId("bulk").setVisible(true);
                this.byId("single").setVisible(false);
            } else {
                this.byId("single").setVisible(true);
                this.byId("bulk").setVisible(false)
            }
        },

        onPressEditBalance: function () {
            if (this.balance) {
                // var oView = this.getView();
                // var that = this;

                // // Check if the error log popover is not already loaded
                // if (!that.pErrorLogPopoverr) {
                //   // Load the error log popover fragment for editing
                //   that.pErrorLogPopoverr = Fragment.load({
                //     id: oView.getId(),
                //     name: "payoutdev.view.payout_balance_edit",
                //     controller: that
                //   }).then(function (oDialogg) {
                //     // Add the popover as a dependent of the view
                //     oView.addDependent(oDialogg);
                //     return oDialogg;
                //   });
                // }

                // // Open the error log popover for editing once it is loaded
                // that.pErrorLogPopoverr.then(function (oDialogg) {
                //   oDialogg.open();
                // });
                if (!this.balancefragment) {
                    this.balancefragment = sap.ui.xmlfragment("payoutdev.view.payout_balance_edit", this);
                    this.getView().addDependent(this.balancefragment);
                    this.balancefragment.open();
                } else {
                    this.balancefragment.open();
                }

                // sap.ui.getCore().byId("BusinessPartner").setValue(this.uid);
            } else {
                MessageBox.warning("Please select the line item")
            }
        },

        onCloseBalanceEdit: function () {
            // Destroy the dialog fragment
            // this.byId("payout_balance_edit").destroy();
            // // Reset the popover dialog
            // this.pErrorLogPopover = undefined;

            this.balancefragment.close();
        },

        onSaveBalanceEdit: function () {
            var oView = sap.ui.getCore();
            let provision = oView.byId("provisiongroupbalance").getValue();
            let adjreasoncode = oView.byId("adjcode").getValue();
            let adjdate = oView.byId("adjdate").getValue();
            let adjdesc = oView.byId("adjdesc").getValue();
            let adjamount = oView.byId("adjamount").getValue();
            // Split the input string by '-'
            var parts = adjdate.split('/');

            // Rearrange parts to "YYYY-MM-DD" format
            var adjdateformattedDate = parts[2] + '-' + parts[0] + '-' + parts[1];

            // console.log(formattedDate); // Output: 2024-07-01
            let formData = {
                "condition": {
                    "BALANCE_ADJUSTMENT_ID": this.balance
                },
                requestBody: {
                    ADJUSTMENT_AMOUNT: adjamount,
                    ADJUSTMENT_DATE: adjdateformattedDate,
                    ADJUSTMENT_REASON_CODE: adjreasoncode,
                    DESCRIPTION: adjdesc,
                    PROVISION_GROUP: provision
                }
            };
            let that = this;
            let oldbaldata = that.balancedata
            //    console.log("oldbaldata", oldbaldata);
            let payoutid = that.globalModel.PayoutProvison;
            let baleditauditlogs = [{
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Balance Adjustment Amount has been updated for Payout ID ${payoutid}`,
                "OLD_VALUE": oldbaldata.adjamount,
                "NEW_VALUE": formData.requestBody.ADJUSTMENT_AMOUNT
            }, {
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Balance Adjustment Date has been updated for Payout ID ${payoutid}`,
                "OLD_VALUE": oldbaldata.adjdateformat,
                "NEW_VALUE": adjdate
            },
            {
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Balance Adjustment Reason Code has been updated for Payout ID ${payoutid}`,
                "OLD_VALUE": oldbaldata.adjreasoncode,
                "NEW_VALUE": formData.requestBody.ADJUSTMENT_REASON_CODE
            },
            {
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Balance Adjustment Description has been updated for Payout ID ${payoutid}`,
                "OLD_VALUE": oldbaldata.description,
                "NEW_VALUE": formData.requestBody.DESCRIPTION
            },
            {
                "CREATED_BY": that.globalModel.userinfoo,
                "REQUEST_MODE": "UPDATE",
                "DESCRIPTION": `Balance Adjustment Provision Group has been updated for Payout ID ${payoutid}`,
                "OLD_VALUE": oldbaldata.provisiongroup,
                "NEW_VALUE": formData.requestBody.PROVISION_GROUP
            },
            ]

            baleditauditlogs = baleditauditlogs.filter(log => log.OLD_VALUE !== log.NEW_VALUE);
            // console.log("postauditlogs", postauditlogs);
            sap.m.MessageBox.show("Do you want to update the data?",
                sap.m.MessageBox.Icon.QUESTION,
                "Confirmation",
                [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                function (oAction) {
                    if (oAction === sap.m.MessageBox.Action.YES) {
                        // Perform AJAX call to update payout details
                        $.ajax({
                            url: that.URL + `/putBalanceAdjustmentNew`,
                            type: 'PUT',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
                            data: JSON.stringify(formData),
                            success: function (response) {
                                that.onLoadpayoutBaladj();
                                // Destroy the edit dialog
                                that.balancefragment.close()
                                var oTable = this.getView().byId("balancetable");
                                oTable.clearSelection();
                                $.ajax({
                                    url: that.URL + "/postAuditLogs",
                                    type: 'POST',
                                    headers: {
                                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                    },
                                    contentType: 'application/json; charset=utf-8',
                                    dataType: 'json',
                                    data: JSON.stringify(baleditauditlogs),
                                    success: function (response) {
                                        // console.log("response", response);
                                        // MessageToast.show(sTextPayoutUpdated);
                                    },
                                    error: function (e) {
                                        console.log("e", e);
                                        // console.log("e.res", e.responseText);
                                    }
                                });
                            },
                            error: function (e) {
                                console.log("error", e);
                            }
                        });

                    }
                });
        },

        /**
         * onReset Function
         *
         * Resets filters and clears input values in the view.
         *
         * @function
         * @private
         */
        onReset: function () {
            // Get reference to the Payout Table
            var oTable = this.byId("idTablePayout");

            // Get the binding for the table items
            var oItemsBinding = oTable.getBinding("rows");

            // Reset table filters
            var oFilter = [];
            oItemsBinding.filter(oFilter);

            // Clear input values in the view
            this.byId("addPayoutCompanySelect").setSelectedKey("");
            this.byId("ventureselect").setSelectedKey("");
            this.byId("venturerevenue").setSelectedKey("");
            this.byId("selectstatussel").setSelectedKey("");
            this.byId("payouttypesel").setSelectedKey("");
            this.byId("idIssueDate1").setValue("");
            this.byId("idIssueDate2").setValue("");
        },

        /**
         * onPressSwitch Function
         *
         * Handles the press event of a switch to toggle between revenue and expense cost centers.
         *
         * @function
         * @private
         */
        onPressSwitch: function () {
            // Reference to the current context
            var that = this;

            // Get the state of the switch
            var state = this.byId("switch").getState();

            // Toggle between revenue and expense cost centers
            if (state === true) {
                that.byId("table23").setVisible(false);
                that.byId("revnuetable").setVisible(true);
                // Update cost centers to revenue-related values
                // that.globalModel.LoadCostCenterViewSummaryList_btp_revenue.data.forEach(element => {
                //     // if (element.REVENUE_COST_CENTER) {
                //     //     element.COST_CENTER = element.REVENUE_COST_CENTER;
                //     // }
                //     // if (element.REVENUE_COST_CENTER_NAME) {
                //     //     element.COST_CENTER_NAME = element.REVENUE_COST_CENTER_NAME;
                //     // }
                //     // if (element.REVENUE_COST_CENTER_DESCRIPTION) {
                //     //     element.COST_CENTER_DESCRIPTION = element.REVENUE_COST_CENTER_DESCRIPTION;
                //     // }

                //     if (element.REVENUE_COST_CENTER === "") {
                //         delete element.REVENUE_COST_CENTER;
                //     }
                //     if (element.REVENUE_COST_CENTER_NAME === "") {
                //         delete element.COST_CENTER_NAME;
                //     }
                //     if (element.REVENUE_COST_CENTER_DESCRIPTION === "") {
                //         delete element.COST_CENTER_DESCRIPTION;
                //     }
                // });
            } else {
                that.byId("table23").setVisible(true);
                that.byId("revnuetable").setVisible(false);
                // Update cost centers to expense-related values
                //     that.globalModel.LoadCostCenterViewSummaryList_btp.data.forEach(element => {
                //         if (element.EXPENSE_COST_CENTER) {
                //             element.COST_CENTER = element.EXPENSE_COST_CENTER;
                //         }
                //         if (element.EXPENSE_COST_CENTER_NAME) {
                //             element.COST_CENTER_NAME = element.EXPENSE_COST_CENTER_NAME;
                //         }
                //         if (element.EXPENSE_COST_CENTER_DESCRIPTION) {
                //             element.COST_CENTER_DESCRIPTION = element.EXPENSE_COST_CENTER_DESCRIPTION;
                //         }

                //         if (element.EXPENSE_COST_CENTER === "") {
                //             element.COST_CENTER = "";
                //         }
                //         if (element.EXPENSE_COST_CENTER_NAME === "") {
                //             element.COST_CENTER_NAME = "";
                //         }
                //         if (element.EXPENSE_COST_CENTER_DESCRIPTION === "") {
                //             element.COST_CENTER_DESCRIPTION = "";
                //         }
                //     });
            }

            // Refresh the model to reflect the changes
            that.getView().getModel("oModel").refresh();
        },

        /**
         * onLoadCostCenterPayoutViewSummary_BTP Function
         *
         * Loads cost center data for a specific payout and updates the model.
         *
         * @function
         * @param {string} id - The ID of the payout.
         * @private
         */
        onLoadCostCenterPayoutViewSummary_BTP: function (id) {
            // Reference to the current context
            var that = this;

            // Get the payout ID from the global model
            var payoutID = that.globalModel.PayoutProvison;

            // Make an AJAX request to fetch cost center data for the specified payout ID
            $.ajax({
                url: that.URL + "/costdisplay?PAYOUT_ID=%27" + payoutID + "%27",
                type: 'GET',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                dataType: "json",
                success: function (data) {
                    that.byId("switch").setState(false)
                    // Update the global model with the fetched cost center data
                    that.globalModel.LoadCostCenterViewSummaryList_btp = data.data.filter(o => (o.EXPENSE_COST_CENTER));
                    that.globalModel.LoadCostCenterViewSummaryList_btp_revenue = data.data.filter(o => (o.REVENUE_COST_CENTER));
                    that.globalModel.LoadCostCenterViewSummaryList_btp_WBS = data.data.filter(o => (o.EXPENSE_COST_CENTER));
                    that.globalModel.LoadCostCenterViewSummaryList_btp_WBS_revenue = data.data.filter(o => (o.REVENUE_COST_CENTER));
                    that.expensecostcenter = data.data.map(item => item.EXPENSE_COST_CENTER);
                    that.revenuecostcenter = data.data.map(item => item.REVENUE_COST_CENTER);
                    // // Process and format the cost center data
                    // that.globalModel.LoadCostCenterViewSummaryList_btp.data.forEach(element => {
                    //     if (element.EXPENSE_COST_CENTER) {
                    //         element.COST_CENTER = element.EXPENSE_COST_CENTER;
                    //     }
                    //     if (element.EXPENSE_COST_CENTER_NAME) {
                    //         element.COST_CENTER_NAME = element.EXPENSE_COST_CENTER_NAME;
                    //     }
                    //     if (element.EXPENSE_COST_CENTER_DESCRIPTION) {
                    //         element.COST_CENTER_DESCRIPTION = element.EXPENSE_COST_CENTER_DESCRIPTION;
                    //     }

                    //     if (element.EXPENSE_COST_CENTER === "") {
                    //         element.COST_CENTER = "";
                    //     }
                    //     if (element.EXPENSE_COST_CENTER_NAME === "") {
                    //         element.COST_CENTER_NAME = "";
                    //     }
                    //     if (element.EXPENSE_COST_CENTER_DESCRIPTION === "") {
                    //         element.COST_CENTER_DESCRIPTION = "";
                    //     }
                    // });

                    // Process and format the cost center data
                    // that.globalModel.LoadCostCenterViewSummaryList_btp_WBS.data.forEach(element => {
                    //     if (element.EXPENSE_COST_CENTER) {
                    //         element.COST_CENTER_WBS = element.EXPENSE_COST_CENTER;
                    //     }
                    //     if (element.EXPENSE_COST_CENTER_NAME) {
                    //         element.COST_CENTER_NAME_WBS = element.EXPENSE_COST_CENTER_NAME;
                    //     }
                    //     if (element.EXPENSE_COST_CENTER_DESCRIPTION) {
                    //         element.COST_CENTER_DESCRIPTION_WBS = element.EXPENSE_COST_CENTER_DESCRIPTION;
                    //     }

                    //     if (element.EXPENSE_COST_CENTER === "") {
                    //         element.COST_CENTER = "";
                    //     }
                    //     if (element.EXPENSE_COST_CENTER_NAME === "") {
                    //         element.COST_CENTER_NAME = "";
                    //     }
                    //     if (element.EXPENSE_COST_CENTER_DESCRIPTION === "") {
                    //         element.COST_CENTER_DESCRIPTION = "";
                    //     }
                    // });

                    // Check if cost center data is available and enable/disable the switch accordingly
                    if (!that.globalModel.LoadCostCenterViewSummaryList_btp.length == 0) {
                        that.byId("switch").setEnabled(true);
                    } else {
                        that.byId("switch").setEnabled(false);
                    }

                    // Create a new JSON model for the cost center data and set it to the view
                    var oModelCost = new JSONModel(data.data);
                    oModelCost.setSizeLimit(500);
                    that.getView().setModel(oModelCost, "oModelCost");

                    // Refresh the main model to reflect the changes
                    that.getView().getModel("oModel").refresh();
                },
                error: function (e) {
                    // Handle error if needed
                }
            });
        },

        /**
         * onSelectPayoutTable Function
         *
         * Handles the selection of a row in the Payout Table.
         *
         * @function
         * @param {object} oEvent - The event object containing information about the selected row.
         * @private
         */
        onSelectPayoutTable: function (oEvent) {
            // Reference to the current context
            var that = this;
            var oTable = oEvent.getSource();
            var iSelectedIndex = oTable.getSelectedIndex();
            if (iSelectedIndex < 0) {
                return;
            }

            // Get relevant data from the selected row
            var oSelect = oTable.getContextByIndex(iSelectedIndex).getObject().PAYOUT_ID;
            var oSelect1 = oTable.getContextByIndex(iSelectedIndex).getObject().COMPANY_CODE;
            var oSelect2 = oTable.getContextByIndex(iSelectedIndex).getObject().EXPENSE_VENTURE;
            var oSelect3 = oTable.getContextByIndex(iSelectedIndex).getObject().BEGIN_DATE_FORMAT;
            var oSelect4 = oTable.getContextByIndex(iSelectedIndex).getObject().END_DATE_FORMAT;
            this.payoutType = oTable.getContextByIndex(iSelectedIndex).getObject().PAYOUT_TYPE
            this.bdate = oSelect3;
            this.comments = oTable.getContextByIndex(iSelectedIndex).getObject().COMMENTS
            // Update global model with selected payout details
            this.globalModel.PayoutProvison = oSelect;
            this.globalModel.CompanyProvison = oSelect1;
            this.globalModel.VentureProvison = oSelect2;
            this.globalModel.BeginDate = oSelect3;
            this.globalModel.EndDate = oSelect4;
            
            // Load cost center data for the selected payout
            this.onLoadCostCenterPayoutViewSummary_BTP(oSelect);

            // Create an object with additional payout details
            var data = {
                payoutID: oTable.getContextByIndex(iSelectedIndex).getObject().PAYOUT_ID,
                venture: oTable.getContextByIndex(iSelectedIndex).getObject().EXPENSE_VENTURE,
                revenueventure: oTable.getContextByIndex(iSelectedIndex).getObject().REVENUE_VENTURE,
                expventure: oTable.getContextByIndex(iSelectedIndex).getObject().EXPENSE_VENTURE,
                revventure: oTable.getContextByIndex(iSelectedIndex).getObject().REVENUE_VENTURE,
                companyCode: oTable.getContextByIndex(iSelectedIndex).getObject().COMPANY_CODE,
                ccode: oTable.getContextByIndex(iSelectedIndex).getObject().COMPANY_CODE,
                expventurename: oTable.getContextByIndex(iSelectedIndex).getObject().EXPENSE_VENTURE_DESCRIPTION,
                revenueventurename: oTable.getContextByIndex(iSelectedIndex).getObject().REVENUE_VENTURE_DESCRIPTION,
                companyCodename: oTable.getContextByIndex(iSelectedIndex).getObject().COMPANY_CODE_DESCRIPTION,
                costCenter: oTable.getContextByIndex(iSelectedIndex).getObject().COST_CENTER,
                status: oTable.getContextByIndex(iSelectedIndex).getObject().STATUS,
                payoutType: oTable.getContextByIndex(iSelectedIndex).getObject().PAYOUT_TYPE,
                bdate: oTable.getContextByIndex(iSelectedIndex).getObject().BEGIN_DATE_FORMAT,
                edate: oTable.getContextByIndex(iSelectedIndex).getObject().END_DATE_FORMAT,
                comments: oTable.getContextByIndex(iSelectedIndex).getObject().COMMENTS,
                // AFE_ID: oTable.getContextByIndex(iSelectedIndex).getObject().AFE_ID,
                // AFE_DESCRIPTION: oTable.getContextByIndex(iSelectedIndex).getObject().AFE_DESCRIPTION,
            };

            // Update global model with additional payout details
            this.globalModel.payoutviewsummary = data;
            that.olddata = JSON.parse(JSON.stringify(data));
            // console.log("this.globalModel.payoutviewsummary", this.globalModel.payoutviewsummary);
            this.globalModel.payoutID_Provision = this.globalModel.payoutviewsummary.payoutID;
            this.globalModel.payoutID_Provision = this.globalModel.payoutID_Provision;
            this.globalModel.payoutviewsummary.JointVenture = data.venture;
            this.globalModel.payoutviewsummary.JointVentureRev = data.revenueventure;
            // this.getModel.AFE_ID=this.globalModel.AFE_ID
            // this.getModel.AFE_DESCRIPTION=this.globalModel.AFE_DESCRIPTION
            this.getView().getModel("oModel").refresh();

            // Fetch additional details such as provision length, JOA details, geo location, etc.
            var payoutId = that.globalModel.payoutID_Provision;

            // Fetch JOA details
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();

                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + `/additional_fields_filter?PAYOUT_ID=${payoutId}`,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        that.globalModel.additionalfields = data.data[0];
                        that.globalModel.additionalfieldsAFE = data.resultafe[0];
                        var oModeladditionalfields = new JSONModel(data.data[0]);
                        that.getView().setModel(oModeladditionalfields, "oModeladditionalfields");
                        that.AFEID = that.globalModel.additionalfieldsAFE.AFE_ID
                        that.AFEdesc = data.resultafe[0].AFE_DESCRIPTION;


                    },
                    error: function (e) {
                    },
                });

            });

            jQuery.ajax({
                type: "GET",
                contentType: "application/json",
                url: that.URL + `/monprojoindisplaytreenew_re?A.PAYOUT_ID=${payoutId}`,
                dataType: "json",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                success: function (data) {
                    that.globalModel.monthlylen = data.data.length;
                },
                error: function (e) {
                }
            });

            this.byId("switch").setState(false);
            this.onPressSwitch();
        },

        /**
         * onSearch Function
         *
         * Handles the search action for payout data based on the selected cost center.
         *
         * @function
         * @private
         */
        onSearch: function (oEvent) {
            // Reference to the current context
            var that = this;
            var sTextShowing = this.oResourceBundle.getText("Showing");
            // Get the selected cost center
            let costCenter2 = that.byId("costcenter_filter").getSelectedKey();

            // Check if a cost center is selected
            if (costCenter2 !== "") {
                // Fetch payout data based on the selected cost center
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/payoutviewdisplay?EXPENSE_COST_CENTER=%27" + costCenter2 + "%27",
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        // Update global model with the fetched payout data
                        that.globalModel.PayoutCostcenter2 = data;
                        that.globalModel.PayoutCostcenter3 = data.data[0].COST_CENTER;
                        that.globalModel.PayoutTableData = that.globalModel.PayoutCostcenter2;

                        // Format date fields in the fetched data
                        that.globalModel.PayoutTableData.data.forEach(element => {
                            if (element.BEGIN_DATE) {
                                var date = element.BEGIN_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                                element.BEGIN_DATE_FORMAT = '';
                            }

                            if (element.END_DATE) {
                                var date = element.END_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.END_DATE_FORMAT = format.toString();
                            } else {
                                element.END_DATE_FORMAT = '';
                            }
                            if (element.CREATED_DATE) {
                                // var date = element.CREATED_DATE.toString();
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                const responseDate = new Date(element.CREATED_DATE.toString());
                                element.CREATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.CREATED_DATE_FORMAT = '';
                            }
                            if (element.UPDATED_DATE) {
                                // var date = element.UPDATED_DATE.toString();
                                const responseDate = new Date(element.UPDATED_DATE.toString());
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                element.UPDATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.UPDATED_DATE_FORMAT = '';
                            }
                        });

                        // Create a new JSON model with the updated payout data
                        var oModelPayout = new JSONModel(data);
                        oModelPayout.setSizeLimit(500);
                        // Set the new model to the view
                        that.getView().setModel(oModelPayout, "oModelPayout");
                        // Update the count display
                        var count = that.byId("idTablePayout").getBinding("rows").getLength();
                        // var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
                        let that=this;
                        var startRecord = that.CurrentPage + 1;
                    var id = that.byId("idset").setText(sTextShowing + startRecord + " to " + count + "/" + that.globalModel.PayoutTableDataCount);
                        // Apply filter function
                        that.applyFilterFunction();
                    }
                });
            } else {
                // If no cost center is selected, reset the relevant global model property
                this.globalModel.PayoutCostcenter3 = "";

                // Apply filter function
                this.applyFilterFunction();
            }
        },

        onGlobalSearch: function (event) {
            let that = this;
            var sTextShowing = this.oResourceBundle.getText("Showing");
            let payoutids = that.sQuery;
            if (payoutids) {
                BusyIndicator.show(0);
                setTimeout(function () {
                    BusyIndicator.hide();
                    jQuery.ajax({
                        type: "GET",
                        headers: {
                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                        },
                        contentType: "application/json",
                        url: that.URL + `/postdisplay_re/0?PAYOUT_ID=${payoutids}`,
                        dataType: "json",
                        async: false,
                        success: function (data) {
                            // Format date fields in the fetched data
                            data.data.forEach(element => {
                                if (element.BEGIN_DATE) {
                                    var date = element.BEGIN_DATE.toString();
                                    var dataArray = date.split('-');
                                    var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                    element.BEGIN_DATE_FORMAT = format.toString();
                                } else {
                                    element.BEGIN_DATE_FORMAT = '';
                                }

                                if (element.END_DATE) {
                                    var date = element.END_DATE.toString();
                                    var dataArray = date.split('-');
                                    var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                    element.END_DATE_FORMAT = format.toString();
                                } else {
                                    element.END_DATE_FORMAT = '';
                                }
                                if (element.CREATED_DATE) {
                                    // var date = element.CREATED_DATE.toString();
                                    // var dataArray = date.split('');
                                    // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                    const responseDate = new Date(element.CREATED_DATE.toString());
                                    element.CREATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                        }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                        }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                                } else {
                                    element.CREATED_DATE_FORMAT = '';
                                }
                                if (element.UPDATED_DATE) {
                                    // var date = element.UPDATED_DATE.toString();
                                    const responseDate = new Date(element.UPDATED_DATE.toString());
                                    // var dataArray = date.split('');
                                    // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                    element.UPDATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                        }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                        }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                                } else {
                                    element.UPDATED_DATE_FORMAT = '';
                                }
                            });

                            // Create a new JSON model with the updated payout data
                            var oModelPayout = new JSONModel(data);
                            oModelPayout.setSizeLimit(500);
                            // Set the new model to the view
                            that.getView().setModel(oModelPayout, "oModelPayout");

                            // Update the count display
                            var count = that.byId("idTablePayout").getBinding("rows").getLength();
                            var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
                        },
                        error: function (e) {
                            console.log("error", e);
                        }
                    })
                })
            } else {
                this.onPayoutadd();
            }
        },

        /**
         * applyFilterFunction Function
         *
         * Applies filters to the payout table based on selected criteria.
         *
         * @function
         * @private
         */
        applyFilterFunction: function () {
            // Other variables for date formatting and messages
            var sTextFilterapplied = this.oResourceBundle.getText("Filterapplied");
            var sTextShowing = this.oResourceBundle.getText("Showing");
            // Reference to the payout table
            var oTable = this.byId("idTablePayout");

            // Get the binding for table items
            var oItemsBinding = oTable.getBinding("rows");

            // Get selected values from filters
            let payout = this.byId("payoutid").getValue();
            var selectedItems = this.byId("addPayoutCompanySelect").getSelectedKey();
            let selectedVenturee = this.byId("ventureselect").getSelectedKey();
            let venturerevenue = this.byId("venturerevenue").getSelectedKey();
            let selectstatussel = this.byId("selectstatussel").getSelectedKey();
            let payouttypesel = this.byId("payouttypesel").getSelectedKey();
            var StartDate = this.byId("idIssueDate1").getValue();
            var EndDate = this.byId("idIssueDate2").getValue();
            let costCenter2 = this.byId("costcenter_filter").getSelectedKey();
            this.globalModel.PayoutCostcenter3 = costCenter2
            var joafilter = this.byId("joafilter").getSelectedKey();
            this.joafilter = joafilter
            let countryfilter = this.byId("countryfilter").getSelectedKey();
            this.countryfilter = countryfilter
            let statefilter = this.byId("statefilter").getSelectedKey();
            this.statefilter = statefilter
            let countyfilter = this.byId("countyfilter").getSelectedKey();
            this.countyfilter = countyfilter
            let wellfilter = this.byId("wellfilter").getSelectedKey();
            this.wellfilter = wellfilter
            let that = this;
            if (joafilter) {
                var filterURL = that.URL + `/additional_fields_filter?JOA=${joafilter}`
            } else if (statefilter && countryfilter && countyfilter) {
                filterURL = that.URL + `/additional_fields_filter?COUNTRY=${countryfilter}&STATE=${statefilter}&COUNTY=${countyfilter}`
            } else if (statefilter && countryfilter) {
                filterURL = that.URL + `/additional_fields_filter?COUNTRY=${countryfilter}&STATE=${statefilter}`
            } else if (countryfilter) {
                filterURL = that.URL + `/additional_fields_filter?COUNTRY=${countryfilter}`
            } else if (statefilter) {
                filterURL = that.URL + `/additional_fields_filter?STATE=${statefilter}`
            } else if (countyfilter) {
                filterURL = that.URL + `/additional_fields_filter?COUNTY=${countyfilter}`
            } else if (wellfilter) {
                filterURL = that.URL + `/additional_fields_filter?WELL=${wellfilter}`
            }
            // console.log("URL", URL);
            that.additionalfields = filterURL
            if (joafilter || countryfilter || statefilter || countyfilter || wellfilter) {
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: filterURL,
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        let payoutids = []
                        data.data.map(element => {
                            payoutids.push(element.PAYOUT_ID)
                        })

                        jQuery.ajax({
                            type: "GET",
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: "application/json",
                            url: that.URL + `/postdisplay_re/0?PAYOUT_ID=${payoutids}`,
                            dataType: "json",
                            async: true,
                            success: function (data) {
                                // Format date fields in the fetched data
                                data.data.forEach(element => {
                                    if (element.BEGIN_DATE) {
                                        var date = element.BEGIN_DATE.toString();
                                        var dataArray = date.split('-');
                                        var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                        element.BEGIN_DATE_FORMAT = format.toString();
                                    } else {
                                        element.BEGIN_DATE_FORMAT = '';
                                    }

                                    if (element.END_DATE) {
                                        var date = element.END_DATE.toString();
                                        var dataArray = date.split('-');
                                        var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                        element.END_DATE_FORMAT = format.toString();
                                    } else {
                                        element.END_DATE_FORMAT = '';
                                    }
                                    if (element.CREATED_DATE) {
                                        // var date = element.CREATED_DATE.toString();
                                        // var dataArray = date.split('');
                                        // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                        const responseDate = new Date(element.CREATED_DATE.toString());
                                        element.CREATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                            }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                            }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                                    } else {
                                        element.CREATED_DATE_FORMAT = '';
                                    }
                                    if (element.UPDATED_DATE) {
                                        // var date = element.UPDATED_DATE.toString();
                                        const responseDate = new Date(element.UPDATED_DATE.toString());
                                        // var dataArray = date.split('');
                                        // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                        element.UPDATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                            }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                            }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                                    } else {
                                        element.UPDATED_DATE_FORMAT = '';
                                    }
                                });

                                // Create a new JSON model with the updated payout data
                                var oModelPayout = new JSONModel(data);
                                oModelPayout.setSizeLimit(500);
                                // Set the new model to the view
                                that.getView().setModel(oModelPayout, "oModelPayout");

                                // Update the count display
                                var count = that.byId("idTablePayout").getBinding("rows").getLength();
                                var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
                            },
                            error: function (e) {
                                console.log("error", e);
                            }
                        })

                    },
                    error: function (e) {
                        console.log("error", e);
                    }
                });
            }

            if (selectedItems && selectedVenturee) {
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + `/postdisplay_re/0?COMPANY_CODE=${selectedItems}&EXPENSE_VENTURE=${selectedVenturee}`,
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        // Format date fields in the fetched data
                        data.data.forEach(element => {
                            if (element.BEGIN_DATE) {
                                var date = element.BEGIN_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                                element.BEGIN_DATE_FORMAT = '';
                            }

                            if (element.END_DATE) {
                                var date = element.END_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.END_DATE_FORMAT = format.toString();
                            } else {
                                element.END_DATE_FORMAT = '';
                            }
                            if (element.CREATED_DATE) {
                                // var date = element.CREATED_DATE.toString();
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                const responseDate = new Date(element.CREATED_DATE.toString());
                                element.CREATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.CREATED_DATE_FORMAT = '';
                            }
                            if (element.UPDATED_DATE) {
                                // var date = element.UPDATED_DATE.toString();
                                const responseDate = new Date(element.UPDATED_DATE.toString());
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                element.UPDATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.UPDATED_DATE_FORMAT = '';
                            }
                        });

                        // Create a new JSON model with the updated payout data
                        var oModelPayout = new JSONModel(data);
                        oModelPayout.setSizeLimit(500);
                        // Set the new model to the view
                        that.getView().setModel(oModelPayout, "oModelPayout");
                        // Update the count display
                        var count = that.byId("idTablePayout").getBinding("rows").getLength();
                        var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
                    },
                    error: function (e) {
                        console.log("error", e);
                    }
                })
            } else if (selectedItems && venturerevenue) {
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + `/postdisplay_re/0?COMPANY_CODE=${selectedItems}&REVENUE_VENTURE=${venturerevenue}`,
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        // Format date fields in the fetched data
                        data.data.forEach(element => {
                            if (element.BEGIN_DATE) {
                                var date = element.BEGIN_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                                element.BEGIN_DATE_FORMAT = '';
                            }

                            if (element.END_DATE) {
                                var date = element.END_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.END_DATE_FORMAT = format.toString();
                            } else {
                                element.END_DATE_FORMAT = '';
                            }
                            if (element.CREATED_DATE) {
                                // var date = element.CREATED_DATE.toString();
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                const responseDate = new Date(element.CREATED_DATE.toString());
                                element.CREATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.CREATED_DATE_FORMAT = '';
                            }
                            if (element.UPDATED_DATE) {
                                // var date = element.UPDATED_DATE.toString();
                                const responseDate = new Date(element.UPDATED_DATE.toString());
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                element.UPDATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.UPDATED_DATE_FORMAT = '';
                            }
                        });

                        // Create a new JSON model with the updated payout data
                        var oModelPayout = new JSONModel(data);
                        oModelPayout.setSizeLimit(500);
                        // Set the new model to the view
                        that.getView().setModel(oModelPayout, "oModelPayout");
                        // Update the count display
                        var count = that.byId("idTablePayout").getBinding("rows").getLength();
                        var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
                    },
                    error: function (e) {
                        console.log("error", e);
                    }
                })
            } else if (selectedItems) {
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + `/postdisplay_re/0?COMPANY_CODE=${selectedItems}`,
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        // Format date fields in the fetched data
                        data.data.forEach(element => {
                            if (element.BEGIN_DATE) {
                                var date = element.BEGIN_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                                element.BEGIN_DATE_FORMAT = '';
                            }

                            if (element.END_DATE) {
                                var date = element.END_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.END_DATE_FORMAT = format.toString();
                            } else {
                                element.END_DATE_FORMAT = '';
                            }
                            if (element.CREATED_DATE) {
                                // var date = element.CREATED_DATE.toString();
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                const responseDate = new Date(element.CREATED_DATE.toString());
                                element.CREATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.CREATED_DATE_FORMAT = '';
                            }
                            if (element.UPDATED_DATE) {
                                // var date = element.UPDATED_DATE.toString();
                                const responseDate = new Date(element.UPDATED_DATE.toString());
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                element.UPDATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.UPDATED_DATE_FORMAT = '';
                            }
                        });

                        // Create a new JSON model with the updated payout data
                        var oModelPayout = new JSONModel(data);
                        oModelPayout.setSizeLimit(500);
                        // Set the new model to the view
                        that.getView().setModel(oModelPayout, "oModelPayout");
                        // Update the count display
                        var count = that.byId("idTablePayout").getBinding("rows").getLength();
                        var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
                    },
                    error: function (e) {
                        console.log("error", e);
                    }
                })
            }

            //     // Date formatting logic when StartDate are present
            //     if (StartDate !== "") {
            //         StartDate = StartDate.toString();
            //         const myArray = StartDate.split(' - ');
            //         const accounting_start_date = myArray[0].toString()
            //         var dataArray = accounting_start_date.split('/');
            //         var Start_date_format = dataArray[0] + '-' + dataArray[1] + '-' + dataArray[2];
            //         const accounting_end_date = myArray[1].toString()
            //         var dataArray = accounting_end_date.split('/');
            //         var End_date_format = dataArray[0] + '-' + dataArray[1] + '-' + dataArray[2];
            //     }
            //     // Date formatting logic when EndDate are present
            //     if (EndDate !== "") {
            //         EndDate = EndDate.toString();
            //         const myArray1 = EndDate.split(' - ');
            //         const accounting_start_date1 = myArray1[0].toString()
            //         var dataArray = accounting_start_date1.split('/');
            //         var Start_date_format1 = dataArray[0] + '-' + dataArray[1] + '-' + dataArray[2];
            //         const accounting_end_date1 = myArray1[1].toString()
            //         var dataArray = accounting_end_date1.split('/');
            //         var End_date_format1 = dataArray[0] + '-' + dataArray[1] + '-' + dataArray[2];
            //     }

            //     // Date formatting logic when both StartDate and EndDate are present
            // if (StartDate !== "" && EndDate !== "") {
            //     // Formatting StartDate
            //     StartDate = StartDate.toString();
            //     const myArray = StartDate.split(' - ');
            //     const accounting_start_date = myArray[0].toString()
            //     var dataArray = accounting_start_date.split('/');
            //     var Start_date_format = dataArray[0] + '-' + dataArray[1] + '-' + dataArray[2];

            //     // Formatting EndDate
            //     const accounting_end_date = myArray[1].toString()
            //     var dataArray = accounting_end_date.split('/');
            //     var End_date_format = dataArray[0] + '-' + dataArray[1] + '-' + dataArray[2];

            //     // Formatting StartDate for the second date range
            //     EndDate = EndDate.toString();
            //     const myArray1 = EndDate.split(' - ');
            //     const accounting_start_date1 = myArray1[0].toString()
            //     var dataArray = accounting_start_date1.split('/');
            //     var Start_date_format1 = dataArray[0] + '-' + dataArray[1] + '-' + dataArray[2];

            //     // Formatting EndDate for the second date range
            //     const accounting_end_date1 = myArray1[1].toString()
            //     var dataArray = accounting_end_date1.split('/');
            //     var End_date_format1 = dataArray[0] + '-' + dataArray[1] + '-' + dataArray[2];
            // }

            // Filtering conditions for various criteria
            if (!payout) {
                var payoutid = {};
            } else {
                BusyIndicator.show(0)
                // var payoutid = new Filter("PAYOUT_ID", FilterOperator.EQ, payout);
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + `/postdisplay_re/0?PAYOUT_ID=${this.payoutId}`,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        BusyIndicator.hide();
                        // Format date fields in the fetched data
                        data.data.forEach(element => {
                            if (element.BEGIN_DATE) {
                                var date = element.BEGIN_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                                element.BEGIN_DATE_FORMAT = '';
                            }

                            if (element.END_DATE) {
                                var date = element.END_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.END_DATE_FORMAT = format.toString();
                            } else {
                                element.END_DATE_FORMAT = '';
                            }
                            if (element.CREATED_DATE) {
                                // var date = element.CREATED_DATE.toString();
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                const responseDate = new Date(element.CREATED_DATE.toString());
                                element.CREATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.CREATED_DATE_FORMAT = '';
                            }
                            if (element.UPDATED_DATE) {
                                // var date = element.UPDATED_DATE.toString();
                                const responseDate = new Date(element.UPDATED_DATE.toString());
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                element.UPDATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.UPDATED_DATE_FORMAT = '';
                            }
                        });

                        // Create a new JSON model with the updated payout data
                        var oModelPayout = new JSONModel(data);
                        oModelPayout.setSizeLimit(500);
                        // Set the new model to the view
                        that.getView().setModel(oModelPayout, "oModelPayout");

                        // Update the count display
                        var count = that.byId("idTablePayout").getBinding("rows").getLength();
                        var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
                    },
                    error: function (e) {
                        console.log("error", e);
                        BusyIndicator.hide();
                    }
                })
            }
            //     if (!selectedItems) {
            //         var companySel = {};
            //     } else {
            //         // var companySel = new Filter("COMPANY_CODE", FilterOperator.EQ, selectedItems);
            //         jQuery.ajax({
            //             type: "GET",
            //             headers: {
            //                 auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            //             },
            //             contentType: "application/json",
            //             url: that.URL + `/postdisplay_re/0?COMPANY_CODE=${selectedItems}`,
            //             dataType: "json",
            //             async: true,
            //             success: function (data) {
            // // Format date fields in the fetched data
            // data.data.forEach(element => {
            // if (element.BEGIN_DATE) {
            //     var date = element.BEGIN_DATE.toString();
            //     var dataArray = date.split('-');
            //     var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
            //     element.BEGIN_DATE_FORMAT = format.toString();
            // } else {
            //     element.BEGIN_DATE_FORMAT = '';
            // }

            // if (element.END_DATE) {
            //     var date = element.END_DATE.toString();
            //     var dataArray = date.split('-');
            //     var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
            //     element.END_DATE_FORMAT = format.toString();
            // } else {
            //     element.END_DATE_FORMAT = '';
            // }

            // if (element.CREATED_DATE) {
            //     var date = element.CREATED_DATE.toString();
            //     var dataArray = date.split('');
            //     var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
            //     element.CREATED_DATE_FORMAT = format.toString();
            // } else {
            //     element.CREATED_DATE_FORMAT = '';
            // }
            // if (element.UPDATED_DATE) {
            //     var date = element.UPDATED_DATE.toString();
            //     var dataArray = date.split('');
            //     var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
            //     element.UPDATED_DATE_FORMAT = format.toString();
            // } else {
            //     element.UPDATED_DATE_FORMAT = '';
            // }
            // });

            // // Create a new JSON model with the updated payout data
            // var oModelPayout = new JSONModel(data);
            // oModelPayout.setSizeLimit(500);
            // // Set the new model to the view
            // that.getView().setModel(oModelPayout, "oModelPayout");
            //  // Update the count display
            //  var count = that.byId("idTablePayout").getBinding("items").getLength();
            //  var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
            //             },
            //             error:function(e){
            // console.log("error", e);
            //             }
            //         })
            //     }

            //     if (!selectedVenturee) {
            //         var ventureSel = {};
            //     } else {
            //         // var ventureSel = new Filter("EXPENSE_VENTURE", FilterOperator.EQ, selectedVenturee);
            //         jQuery.ajax({
            //             type: "GET",
            //             headers: {
            //                 auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            //             },
            //             contentType: "application/json",
            //             url: that.URL + `/postdisplay_re/0?EXPENSE_VENTURE=${selectedVenturee}`,
            //             dataType: "json",
            //             async: true,
            //             success: function (data) {
            // // Format date fields in the fetched data
            // data.data.forEach(element => {
            // if (element.BEGIN_DATE) {
            //     var date = element.BEGIN_DATE.toString();
            //     var dataArray = date.split('-');
            //     var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
            //     element.BEGIN_DATE_FORMAT = format.toString();
            // } else {
            //     element.BEGIN_DATE_FORMAT = '';
            // }

            // if (element.END_DATE) {
            //     var date = element.END_DATE.toString();
            //     var dataArray = date.split('-');
            //     var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
            //     element.END_DATE_FORMAT = format.toString();
            // } else {
            //     element.END_DATE_FORMAT = '';
            // }

            // if (element.CREATED_DATE) {
            //     var date = element.CREATED_DATE.toString();
            //     var dataArray = date.split('');
            //     var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
            //     element.CREATED_DATE_FORMAT = format.toString();
            // } else {
            //     element.CREATED_DATE_FORMAT = '';
            // }
            // if (element.UPDATED_DATE) {
            //     var date = element.UPDATED_DATE.toString();
            //     var dataArray = date.split('');
            //     var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
            //     element.UPDATED_DATE_FORMAT = format.toString();
            // } else {
            //     element.UPDATED_DATE_FORMAT = '';
            // }
            // });

            // // Create a new JSON model with the updated payout data
            // var oModelPayout = new JSONModel(data);
            // oModelPayout.setSizeLimit(500);
            // // Set the new model to the view
            // that.getView().setModel(oModelPayout, "oModelPayout");

            // // Update the count display
            // var count = that.byId("idTablePayout").getBinding("items").getLength();
            // var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
            //             },
            //             error:function(e){
            // console.log("error", e);
            //             }
            //         })
            //     }

            //     if (!venturerevenue) {
            //         var ventureRevnue = {};
            //     } else {
            //         // var ventureRevnue = new Filter("REVENUE_VENTURE", FilterOperator.EQ, venturerevenue);
            //         jQuery.ajax({
            //             type: "GET",
            //             headers: {
            //                 auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            //             },
            //             contentType: "application/json",
            //             url: that.URL + `/postdisplay_re/0?REVENUE_VENTURE=${venturerevenue}`,
            //             dataType: "json",
            //             async: true,
            //             success: function (data) {
            // // Format date fields in the fetched data
            // data.data.forEach(element => {
            // if (element.BEGIN_DATE) {
            //     var date = element.BEGIN_DATE.toString();
            //     var dataArray = date.split('-');
            //     var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
            //     element.BEGIN_DATE_FORMAT = format.toString();
            // } else {
            //     element.BEGIN_DATE_FORMAT = '';
            // }

            // if (element.END_DATE) {
            //     var date = element.END_DATE.toString();
            //     var dataArray = date.split('-');
            //     var format = dataArray[1] + '-' + dataArray[2] + '-' + dataArray[0];
            //     element.END_DATE_FORMAT = format.toString();
            // } else {
            //     element.END_DATE_FORMAT = '';
            // }

            // if (element.CREATED_DATE) {
            //     var date = element.CREATED_DATE.toString();
            //     var dataArray = date.split('');
            //     var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
            //     element.CREATED_DATE_FORMAT = format.toString();
            // } else {
            //     element.CREATED_DATE_FORMAT = '';
            // }
            // if (element.UPDATED_DATE) {
            //     var date = element.UPDATED_DATE.toString();
            //     var dataArray = date.split('');
            //     var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
            //     element.UPDATED_DATE_FORMAT = format.toString();
            // } else {
            //     element.UPDATED_DATE_FORMAT = '';
            // }
            // });

            // // Create a new JSON model with the updated payout data
            // var oModelPayout = new JSONModel(data);
            // oModelPayout.setSizeLimit(500);
            // // Set the new model to the view
            // that.getView().setModel(oModelPayout, "oModelPayout");

            // // Update the count display
            // var count = that.byId("idTablePayout").getBinding("items").getLength();
            // var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
            //             },
            //             error:function(e){
            // console.log("error", e);
            //             }
            //         })
            //     }

            if (!this.byId("selectstatussel").getSelectedKey()) {
                var selectedPayoutStatus = {};
            } else {
                // var selectedPayoutStatus = new Filter("STATUS", FilterOperator.EQ, selectstatussel);
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + `/postdisplay_re/0?STATUS=${selectstatussel}`,
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        // Format date fields in the fetched data
                        data.data.forEach(element => {
                            if (element.BEGIN_DATE) {
                                var date = element.BEGIN_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                                element.BEGIN_DATE_FORMAT = '';
                            }

                            if (element.END_DATE) {
                                var date = element.END_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.END_DATE_FORMAT = format.toString();
                            } else {
                                element.END_DATE_FORMAT = '';
                            }
                            if (element.CREATED_DATE) {
                                // var date = element.CREATED_DATE.toString();
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                const responseDate = new Date(element.CREATED_DATE.toString());
                                element.CREATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.CREATED_DATE_FORMAT = '';
                            }
                            if (element.UPDATED_DATE) {
                                // var date = element.UPDATED_DATE.toString();
                                const responseDate = new Date(element.UPDATED_DATE.toString());
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                element.UPDATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.UPDATED_DATE_FORMAT = '';
                            }
                        });

                        // Create a new JSON model with the updated payout data
                        var oModelPayout = new JSONModel(data);
                        oModelPayout.setSizeLimit(500);
                        // Set the new model to the view
                        that.getView().setModel(oModelPayout, "oModelPayout");

                        // Update the count display
                        var count = that.byId("idTablePayout").getBinding("rows").getLength();
                        var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
                    },
                    error: function (e) {
                        console.log("error", e);
                    }
                })
            }

            if (!this.byId("payouttypesel").getSelectedKey()) {
                var SelectedPayoutType = {};
            } else {
                // var SelectedPayoutType = new Filter("PAYOUT_TYPE", FilterOperator.EQ, payouttypesel);
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + `/postdisplay_re/0?PAYOUT_TYPE=${payouttypesel}`,
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        // Format date fields in the fetched data
                        data.data.forEach(element => {
                            if (element.BEGIN_DATE) {
                                var date = element.BEGIN_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                                element.BEGIN_DATE_FORMAT = '';
                            }

                            if (element.END_DATE) {
                                var date = element.END_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.END_DATE_FORMAT = format.toString();
                            } else {
                                element.END_DATE_FORMAT = '';
                            }
                            if (element.CREATED_DATE) {
                                // var date = element.CREATED_DATE.toString();
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                const responseDate = new Date(element.CREATED_DATE.toString());
                                element.CREATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.CREATED_DATE_FORMAT = '';
                            }
                            if (element.UPDATED_DATE) {
                                // var date = element.UPDATED_DATE.toString();
                                const responseDate = new Date(element.UPDATED_DATE.toString());
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                element.UPDATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.UPDATED_DATE_FORMAT = '';
                            }
                        });

                        // Create a new JSON model with the updated payout data
                        var oModelPayout = new JSONModel(data);
                        oModelPayout.setSizeLimit(500);
                        // Set the new model to the view
                        that.getView().setModel(oModelPayout, "oModelPayout");

                        // Update the count display
                        var count = that.byId("idTablePayout").getBinding("rows").getLength();
                        var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
                    },
                    error: function (e) {
                        console.log("error", e);
                    }
                })
            }

            if (!StartDate) {
                var Startdate = {};
            } else {
                // var Startdate = new Filter("BEGIN_DATE_FORMAT", FilterOperator.BT, Start_date_format, End_date_format);
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + `/postdisplay_re/0?BEGIN_DATE=${StartDate}`,
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        // Format date fields in the fetched data
                        data.data.forEach(element => {
                            if (element.BEGIN_DATE) {
                                var date = element.BEGIN_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                                element.BEGIN_DATE_FORMAT = '';
                            }

                            if (element.END_DATE) {
                                var date = element.END_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.END_DATE_FORMAT = format.toString();
                            } else {
                                element.END_DATE_FORMAT = '';
                            }
                            if (element.CREATED_DATE) {
                                // var date = element.CREATED_DATE.toString();
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                const responseDate = new Date(element.CREATED_DATE.toString());
                                element.CREATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.CREATED_DATE_FORMAT = '';
                            }
                            if (element.UPDATED_DATE) {
                                // var date = element.UPDATED_DATE.toString();
                                const responseDate = new Date(element.UPDATED_DATE.toString());
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                element.UPDATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.UPDATED_DATE_FORMAT = '';
                            }
                        });

                        // Create a new JSON model with the updated payout data
                        var oModelPayout = new JSONModel(data);
                        oModelPayout.setSizeLimit(500);
                        // Set the new model to the view
                        that.getView().setModel(oModelPayout, "oModelPayout");

                        // Update the count display
                        var count = that.byId("idTablePayout").getBinding("rows").getLength();
                        var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
                    },
                    error: function (e) {
                        console.log("error", e);
                    }
                })
            }

            if (!EndDate) {
                var Enddate = {};
            } else {
                // var Enddate = new Filter("END_DATE_FORMAT", FilterOperator.BT, Start_date_format1, End_date_format1);
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + `/postdisplay_re/0?END_DATE=${EndDate}`,
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        // Format date fields in the fetched data
                        data.data.forEach(element => {
                            if (element.BEGIN_DATE) {
                                var date = element.BEGIN_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.BEGIN_DATE_FORMAT = format.toString();
                            } else {
                                element.BEGIN_DATE_FORMAT = '';
                            }

                            if (element.END_DATE) {
                                var date = element.END_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.END_DATE_FORMAT = format.toString();
                            } else {
                                element.END_DATE_FORMAT = '';
                            }
                            if (element.CREATED_DATE) {
                                // var date = element.CREATED_DATE.toString();
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                const responseDate = new Date(element.CREATED_DATE.toString());
                                element.CREATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.CREATED_DATE_FORMAT = '';
                            }
                            if (element.UPDATED_DATE) {
                                // var date = element.UPDATED_DATE.toString();
                                const responseDate = new Date(element.UPDATED_DATE.toString());
                                // var dataArray = date.split('');
                                // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                                element.UPDATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                    }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                    }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                            } else {
                                element.UPDATED_DATE_FORMAT = '';
                            }
                        });

                        // Create a new JSON model with the updated payout data
                        var oModelPayout = new JSONModel(data);
                        oModelPayout.setSizeLimit(500);
                        // Set the new model to the view
                        that.getView().setModel(oModelPayout, "oModelPayout");

                        // Update the count display
                        var count = that.byId("idTablePayout").getBinding("rows").getLength();
                        var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
                    },
                    error: function (e) {
                        console.log("error", e);
                    }
                })
            }

            // Create an array of filters
            // var oFilter = [Startdate, Enddate];

            // Update global model properties with filter values
            this.globalModel.payoutidd = this.payoutids;
            this.byId("payoutid").setValue(this.payoutids);
            this.globalModel.CompanyCodeFilter = selectedItems;
            this.byId("addPayoutCompanySelect").setSelectedKey(selectedItems);
            this.globalModel.VentureFilter = selectedVenturee;
            this.byId("ventureselect").setSelectedKey(selectedVenturee);
            this.globalModel.RevenueVentureFilter = venturerevenue;
            this.byId("venturerevenue").setSelectedKey(venturerevenue);
            this.globalModel.StatusFilter = selectstatussel;
            this.globalModel.TypeFilter = payouttypesel;
            this.globalModel.StartDateFilter = StartDate;
            this.globalModel.EndDateFilter = EndDate;
            // Apply filters to table items
            // oItemsBinding.filter(oFilter, true);

            // Destroy the filter
            this.byId("payout_filter").destroy();
            this.pErrorLogPopover = undefined;

            // Show filter applied message
            MessageToast.show(sTextFilterapplied);


        },

        onChangeCounty: function () {
            let countryfilter = this.byId("countryfilter").getSelectedKey();
            this.byId("statefilter").setSelectedKey("");
            this.byId("countyfilter").setSelectedKey("");
            let that = this;
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + `/additional_fields_filter?COUNTRY=${countryfilter}`,
                dataType: "json",
                async: true,
                success: function (data) {
                    // Extract the `STATE` values
                    const states = data.data.map(item => item.STATE);

                    // Get unique states using Set
                    const uniqueStates = [...new Set(states)];

                    // Create a new JSON model with the updated payout data
                    var oModelState = new JSONModel(uniqueStates);
                    oModelState.setSizeLimit(500);
                    // Set the new model to the view
                    that.getView().setModel(oModelState, "oModelState");
                },
                error: function (e) {
                    console.log("error", e);
                }
            })

        },

        onChangeState: function () {
            let statefilter = this.byId("statefilter").getSelectedKey();
            this.byId("countyfilter").setSelectedKey("");
            let that = this;
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + `/additional_fields_filter?STATE=${statefilter}`,
                dataType: "json",
                async: true,
                success: function (data) {
                    // Extract the `STATE` values
                    const Country = data.data.map(item => item.COUNTY);

                    // Get unique states using Set
                    const uniqueCountry = [...new Set(Country)];

                    // Create a new JSON model with the updated payout data
                    var oModelCountry = new JSONModel(uniqueCountry);
                    oModelCountry.setSizeLimit(500);
                    // Set the new model to the view
                    that.getView().setModel(oModelCountry, "oModelCountry");
                },
                error: function (e) {
                    console.log("error", e);
                }
            })
        },

        /**
         * Handles the navigation to the WBS Provision page.
         *
         * @function
         * @private
         */
        onWBSProvisions: function () {
            // Get the text for the warning message
            var sTextSelect = this.oResourceBundle.getText("Pleaseselectthelineitem");

            // Get the current payout ID from the global model
            var payoutID = this.globalModel.PayoutProvison;

            // Check if a payout ID is available
            if (payoutID !== " ") {
                // this.onLoadData();
                // If available, navigate to the specified route with the payout ID as a parameter
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("RouteWBSProvisionPage", {
                    payoutid: this.globalModel.payoutviewsummary.payoutID,
                    recal: false
                });
            } else {
                // If no payout ID is available, show a warning message
                MessageBox.warning(sTextSelect);
            }
        },

        /**
         * Cancels the filter on the Payout table.
         *
         * @function
         * @private
         */
        onCancel: function () {
            // Get the Payout table
            var oPayoutID = this.byId("idTablePayout");

            // Get the items binding of the table
            var oItemsBinding = oPayoutID.getBinding("rows");

            // Clear any existing filters on the items binding
            var oFilter = [];
            oItemsBinding.filter(oFilter);
        },

        /**
         * Event handler for the change event of the venture selection.
         * Retrieves data based on the selected company code and venture, and sets the model accordingly.
         *
         * @function
         * @private
         */
        onVentureChange: function () {
            var that = this;

            // Get the selected company code and venture
            let companycode = that.byId("addPayoutCompanySelect").getSelectedKey();
            let venture = that.byId("ventureselect").getSelectedKey();

            // Make an AJAX call to retrieve data based on the selected company code and venture
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/praventurename_cc_2022/" + companycode + "/" + venture,
                dataType: "json",
                async: false,
                success: function (data) {
                    // Set the retrieved data to the model
                    var oModelJOADetailss = new JSONModel(data.data[0]);
                    that.getView().setModel(oModelJOADetailss, "oModelJOADetailss");
                },
                error: function (e) {
                    // Handle error if needed
                },
            });
        },

        /**
         * Event handler for the change event of the company selection.
         * Validates the selected company code and retrieves data based on it.
         *
         * @function
         * @param {sap.ui.base.Event} oEvent The event object
         * @private
         */
        onCompanyChange: function (oEvent) {
            var sTextValidCompanyCode = this.oResourceBundle.getText("ValidCompanyCode");
            var oValidatedComboBox = oEvent.getSource(),
                sSelectedKey = oValidatedComboBox.getSelectedKey(),
                sValue = oValidatedComboBox.getValue();

            // Validate the selected company code
            if (!sSelectedKey && sValue) {
                oValidatedComboBox.setValueState(ValueState.Error);
                oValidatedComboBox.setValueStateText(sTextValidCompanyCode);
            } else {
                oValidatedComboBox.setValueState(ValueState.None);
            }

            var that = this;

            // Get the selected company code
            let companycode = that.byId("addPayoutCompanySelect").getSelectedKey();

            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                // Make an AJAX call to retrieve data based on the selected company code
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/payvendisplayexpense?COMPANY_CODE=%27" + companycode + "%27",
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        // Sort by EXPENSE_VENTURE in ascending order
                        data.data.sort((a, b) => a.EXPENSE_VENTURE - b.EXPENSE_VENTURE);
                        // Set the retrieved data to the model
                        that.globalModel.PayoutCostcenter = data;
                        var oModelExpenseVenture = new JSONModel(data);
                        oModelExpenseVenture.setSizeLimit(500);
                        that.getView().setModel(oModelExpenseVenture, "oModelExpenseVenture");
                    }
                });
            });

            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/payvendisplayrevenue?COMPANY_CODE=%27" + companycode + "%27",
                dataType: "json",
                async: true,
                success: function (data) {
                    // Sort by REVENUE_VENTURE in ascending order
                    data.data.sort((a, b) => a.REVENUE_VENTURE - b.REVENUE_VENTURE);
                    // Set the retrieved data to the model
                    that.globalModel.PayoutCostcenter = data;
                    var oModelRevenueVenture = new JSONModel(data);
                    oModelRevenueVenture.setSizeLimit(500);
                    that.getView().setModel(oModelRevenueVenture, "oModelRevenueVenture");
                }
            });

            // Clear the venture selection
            that.byId("ventureselect").setSelectedKey("");
            that.byId("venturerevenue").setSelectedKey("");
        },

        /**
         * Event handler for the change event of the venture selection.
         * Validates the selected venture.
         *
         * @function
         * @param {sap.ui.base.Event} oEvent The event object
         * @private
         */
        onChangeVenture: function (oEvent) {
            var sTextValidVenture = this.oResourceBundle.getText("ValidVenture");
            var oValidatedComboBox = oEvent.getSource(),
                sSelectedKey = oValidatedComboBox.getSelectedKey(),
                sValue = oValidatedComboBox.getValue();

            // Validate the selected venture
            if (!sSelectedKey && sValue) {
                oValidatedComboBox.setValueState(ValueState.Error);
                oValidatedComboBox.setValueStateText(sTextValidVenture);
            } else {
                oValidatedComboBox.setValueState(ValueState.None);
            }
        },

        /**
         * Event handler for the change event of the company selection in the Payout Add dialog.
         * Retrieves venture data based on the selected company code and sets the model accordingly.
         *
         * @function
         * @private
         */
        onchangecompanycode: function (oEvent) {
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
                        that.byId("companycodelist").setValue(companycode);
                        // Set the retrieved data to the model and reset value states
                        var oModelPayoutVenture = new JSONModel(data);
                        oModelPayoutVenture.setSizeLimit(500);
                        that.getView().setModel(oModelPayoutVenture, "oModelPayoutVenture");
                        // that.byId("expenseventure").setValueState("None");
                        // that.byId("Revenueventure").setValueState("None");

                        that.byId("expensevenutelist").setValue("");
                        that.byId("revenuevenutelist").setValue("");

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

        /**
         * Event handler for navigating to the next tab in the Payout View Summary page.
         *
         * @function
         * @private
         */
        onNextPayoutviewsummary: function () {
            this.byId("icontab111").setSelectedKey("2");
        },

        /**
         * Event handler for clearing the filter criteria in the Payout View Summary page.
         *
         * @function
         * @private
         */
        onClearFilter: function () {
            this.byId("payoutid").setValue("");
            this.byId("addPayoutCompanySelect").setSelectedKey("");
            this.byId("ventureselect").setSelectedKey("");
            this.byId("venturerevenue").setSelectedKey("");
            this.byId("costcenter_filter").setSelectedKey("");
            this.byId("selectstatussel").setSelectedKey("");
            this.byId("payouttypesel").setSelectedKey("");
            this.byId("idIssueDate1").setValue("");
            this.byId("idIssueDate2").setValue("");
            this.byId("joafilter").setSelectedKey("");
            this.byId("countryfilter").setSelectedKey("");
            this.byId("statefilter").setSelectedKey("");
            this.byId("countyfilter").setSelectedKey("");
            this.byId("wellfilter").setSelectedKey("");

            this.globalModel.payoutidd = ""
            this.globalModel.CompanyCodeFilter = ""
            this.globalModel.VentureFilter = ""
            this.globalModel.RevenueVentureFilter = ""
            this.globalModel.PayoutCostcenter3 = ""
            this.globalModel.StatusFilter = ""
            this.globalModel.TypeFilter = ""
            this.globalModel.StartDateFilter = ""
            this.globalModel.EndDateFilter = ""
            this.joafilter = ""
            this.countryfilter = ""
            this.statefilter = ""
            this.countyfilter = ""
            this.wellfilter = ""
        },

        /**
         * Event handler for getting the latest filter criteria in the Payout View Summary page.
         *
         * @function
         * @private
         */
        onGetLatestFilter: function () {
            this.byId("payoutid").setValue(this.globalModel.payoutidd);
            this.byId("addPayoutCompanySelect").setSelectedKey(this.globalModel.CompanyCodeFilter);
            this.byId("ventureselect").setSelectedKey(this.globalModel.VentureFilter);
            this.byId("venturerevenue").setSelectedKey(this.globalModel.RevenueVentureFilter);
            this.byId("costcenter_filter").setSelectedKey(this.globalModel.PayoutCostcenter3);
            this.byId("selectstatussel").setSelectedKey(this.globalModel.StatusFilter);
            this.byId("payouttypesel").setSelectedKey(this.globalModel.TypeFilter);
            this.byId("idIssueDate1").setValue(this.globalModel.StartDateFilter);
            this.byId("idIssueDate2").setValue(this.globalModel.EndDateFilter);
            this.byId("joafilter").setSelectedKey(this.joafilter);
            this.byId("countryfilter").setSelectedKey(this.countryfilter);
            this.byId("statefilter").setSelectedKey(this.statefilter);
            this.byId("countyfilter").setSelectedKey(this.countyfilter);
            this.byId("wellfilter").setSelectedKey(this.wellfilter);
        },

        /**
         * Event handler for navigating to the next tab in the Payout Add page, specifically to the Expense tab.
         *
         * @function
         * @private
         */
        onNextPayoutAdd: function () {
            // let data = {
            //     PAYOUT_ID: this.byId("productInputpayout").getValue(),
            //     VENTURE: this.byId("ventureselect").getSelectedKey(),
            //     COMPANY_CODE: this.byId("addPayoutCompanySelect").getSelectedKey(),
            //     STATUS: this.byId("selectstatus").getSelectedKey(),
            //     PAYOUT_TYPE: this.byId("payouttypeadd").getSelectedKey(),
            //     BEGIN_DATE: this.byId("idIssueDate11").getValue(),
            //     END_DATE: this.byId("idIssueDate22").getValue()
            // }
            // this.byId("onVentureSelect").setValue(this.byId("ventureselect").getSelectedKey());
            // this.byId("idCompanyCode11").setValue(this.byId("addPayoutCompanySelect").getSelectedKey());
            // this.onLoadCostCenterFilter();

            // Set visibility and enable/disable properties for UI elements
            this.byId("icontab11").setSelectedKey("Expense");
            this.byId("next").setVisible(false);
            this.byId("revenue").setVisible(false);
            this.byId("idexpense").setEnabled(true);
            this.byId("payoutidheader").setEnabled(false);
            this.byId("payoutheader").setVisible(true);
            this.byId("save").setVisible(true);

            var selec = this.byId("idrevcostcenter").getSelected();
            if (selec === false) {
                this.byId("revenue").setVisible(true);
            }
        },

        /**
         * Event handler for navigating to the next tab in the Payout Add page, specifically to the Revenue tab.
         *
         * @function
         * @private
         */
        onNextPayoutRevenue: function () {
            // Set visibility and enable/disable properties for UI elements
            this.byId("icontab11").setSelectedKey("Revenue");
            this.byId("revenue").setVisible(false);
            this.byId("save").setVisible(true);
            this.byId("previous").setVisible(true);
            this.byId("idrevenue").setEnabled(true);
            this.byId("payoutheader").setVisible(false);

            this.byId("idexpense").setEnabled(false);
            this.byId("payoutidheader").setEnabled(false);
        },

        /**
         * Event handler for navigating to the previous tab in the Payout Add page, specifically from the Revenue tab to the Expense tab.
         *
         * @function
         * @private
         */
        onPreviousExpense: function () {
            // Set visibility and enable/disable properties for UI elements
            this.byId("icontab11").setSelectedKey("Expense");
            this.byId("revenue").setVisible(true);
            this.byId("save").setVisible(true);
            this.byId("previous").setVisible(false);
            this.byId("payoutheader").setVisible(true);
            this.byId("idrevenue").setEnabled(false);
            this.byId("idexpense").setEnabled(true);
            this.byId("payoutidheader").setEnabled(false);
        },

        /**
         * onPreviousPayout Function
         *
         * Function to handle actions when the previous payout is selected.
         *
         * @function
         * @private
         */
        onPreviousPayout: function () {
            // Set the selected key to "PayoutHeader" for the icon tab
            this.byId("icontab11").setSelectedKey("PayoutHeader");

            // Hide the revenue element
            this.byId("revenue").setVisible(false);

            // Show the "Next" and "Save" buttons
            this.byId("next").setVisible(true);
            this.byId("save").setVisible(true);

            // Hide the payout header element
            this.byId("payoutheader").setVisible(false);

            this.byId("idexpense").setEnabled(false);
            this.byId("payoutidheader").setEnabled(true);
        },

        /**
         * Event handler for saving Payout Add data. It collects selected expense and revenue cost centers,
         * merges them into a single array, and sends a POST request to save the Payout Add data.
         *
         * @function
         * @private
         */
        onSavePayoutAdd: function () {
            var oTableexp = this.byId("idexpensetable");
            var oTablerev = this.byId("idrevenuetable");
            var sTextMandatoryfieldsnotempty = this.oResourceBundle.getText("Mandatoryfieldsnotempty");
            if (this.checkbox === false) {
                var itemIndex = oTableexp.indexOfItem(oTableexp.getSelectedItem());
                var payoutId = this.byId("productInputpayout").getValue();
                var sTextPayoutIDalreadyexist = this.oResourceBundle.getText("PayoutIDalreadyexist");
                var sTextPayoutIDcreatedsuccessfully = this.oResourceBundle.getText("PayoutIDcreatedsuccessfully");
                var selectedExpenseCostCenter = [];
                // Function to collect selected Expense cost centers from the given table
                if (itemIndex !== -1) {
                    var oItems = oTableexp.getSelectedItems();
                    for (var i = 0; i < oItems.length; i++) {
                        let constCenter = oItems[i].getAggregation("cells")[0].getText();
                        let constCenterName = oItems[i].getAggregation("cells")[1].getText();
                        let constCenterNameDesc = oItems[i].getAggregation("cells")[2].getValue();
                        selectedExpenseCostCenter.push({
                            'PAYOUT_ID': payoutId,
                            'EXPENSE_COST_CENTER': constCenter,
                            'EXPENSE_COST_CENTER_NAME': constCenterName,
                            'EXPENSE_COST_CENTER_DESCRIPTION': constCenterNameDesc,
                            'CREATED_BY': this.byId("iduser").getText()
                        });
                    }
                }

                var itemIndex = oTablerev.indexOfItem(oTablerev.getSelectedItem());
                var selectedrevenueCostCenter = [];
                // Function to collect selected Revenue cost centers from the given table
                if (itemIndex !== -1) {
                    var oItems = oTablerev.getSelectedItems();
                    for (var i = 0; i < oItems.length; i++) {
                        let constCenter = oItems[i].getAggregation("cells")[0].getText();
                        let constCenterName = oItems[i].getAggregation("cells")[1].getText();
                        let constCenterNameDesc = oItems[i].getAggregation("cells")[2].getValue();
                        selectedrevenueCostCenter.push({
                            'PAYOUT_ID': payoutId,
                            'REVENUE_COST_CENTER': constCenter,
                            'REVENUE_COST_CENTER_NAME': constCenterName,
                            'REVENUE_COST_CENTER_DESCRIPTION': constCenterNameDesc,
                            'CREATED_BY': this.byId("iduser").getText()
                        });
                    }
                }
                var selectedCostCenter = [];
                // Merge expense and revenue cost centers into a single array
                if (selectedExpenseCostCenter.length >= selectedrevenueCostCenter.length) {
                    selectedExpenseCostCenter.forEach((expenseItem, index) => {
                        const revenueItem = selectedrevenueCostCenter[index];

                        const mergedItem = {
                            ...expenseItem,
                            ...revenueItem
                        };

                        selectedCostCenter.push(mergedItem);
                    });
                } else {
                    selectedrevenueCostCenter.forEach((revenueItem, index) => {
                        const expenseItem = selectedExpenseCostCenter[index];

                        const mergedItem = {
                            ...revenueItem,
                            ...expenseItem
                        };

                        selectedCostCenter.push(mergedItem);
                    });
                }
                var oItems = oTableexp.getItems();
                var oItemsrev = oTablerev.getItems();
                var arrayexp = [];
                var arrayrev = [];
                for (let i = 0; i < oItems.length; i++) {
                    const selectedexp = oItems[i].getSelected();
                    arrayexp.push(selectedexp)
                }
                for (let i = 0; i < oItemsrev.length; i++) {
                    const selectedrev = oItemsrev[i].getSelected();
                    arrayrev.push(selectedrev);
                }
                var costcenterexp = arrayexp.toString().includes(true);
                var costcenterrev = arrayrev.toString().includes(true);
                //console.log(selectedCostCenter);

            } else {
                var costcenterrev = true;
                this.revenueventure = this.expenseventure;
                this.revenueventurename = this.expenseventurename
                var itemIndex = oTableexp.indexOfItem(oTableexp.getSelectedItem());
                var payoutId = this.byId("productInputpayout").getValue();
                var sTextPayoutIDalreadyexist = this.oResourceBundle.getText("PayoutIDalreadyexist");
                var sTextPayoutIDcreatedsuccessfully = this.oResourceBundle.getText("PayoutIDcreatedsuccessfully");
                var selectedCostCenter = [];
                if (itemIndex !== -1) {
                    var oItems = oTableexp.getSelectedItems();
                    for (var i = 0; i < oItems.length; i++) {
                        let constCenter = oItems[i].getAggregation("cells")[0].getText();
                        let constCenterName = oItems[i].getAggregation("cells")[1].getText();
                        let constCenterNameDesc = oItems[i].getAggregation("cells")[2].getValue();
                        selectedCostCenter.push({
                            'PAYOUT_ID': payoutId,
                            'EXPENSE_COST_CENTER': constCenter,
                            'EXPENSE_COST_CENTER_NAME': constCenterName,
                            'EXPENSE_COST_CENTER_DESCRIPTION': constCenterNameDesc,
                            "REVENUE_COST_CENTER": constCenter,
                            "REVENUE_COST_CENTER_NAME": constCenterName,
                            "REVENUE_COST_CENTER_DESCRIPTION": constCenterNameDesc,
                            'CREATED_BY': this.byId("iduser").getText()
                        });
                    }
                }
                var oItems = oTableexp.getItems();
                var arrayexp = [];
                for (let i = 0; i < oItems.length; i++) {
                    const selectedexp = oItems[i].getSelected();
                    arrayexp.push(selectedexp)
                }
                var costcenterexp = arrayexp.toString().includes(true);
            }

            // console.log("oTableexp", oTableexp.getItems()[1].getSelected());

            var PAYOUT_ID = this.byId("productInputpayout").getValue();
            var STATUS = this.byId("selectstatus").getSelectedKey()
            var PAYOUT_TYPE = this.byId("payouttypeadd").getSelectedKey()
            var BEGIN_DATE = this.byId("idIssueDate11").getValue()
            var END_DATE = this.byId("idIssueDate22").getValue()
            let AFE_ID = this.byId("idafid").getValue()
            let AFE_DESCRIPTION = this.byId("idafdescription").getValue()
            if (costcenterrev == true && costcenterexp == true && PAYOUT_ID !== "" && STATUS !== "" && PAYOUT_TYPE !== "" && BEGIN_DATE !== "" && END_DATE !== "" && AFE_ID !== "" && AFE_DESCRIPTION !== "") {
                // Prepare the data object
                let data = {
                    PAYOUT_ID: PAYOUT_ID,
                    COMPANY_CODE: this.companycode,
                    COMPANY_CODE_DESCRIPTION: this.companycodename,
                    EXPENSE_VENTURE: this.expenseventure,
                    REVENUE_VENTURE: this.revenueventure,
                    EXPENSE_VENTURE_DESCRIPTION: this.expenseventurename,
                    REVENUE_VENTURE_DESCRIPTION: this.revenueventurename,
                    AFE_ID: AFE_ID,
                    AFE_DESCRIPTION: AFE_DESCRIPTION,
                    COST_CENTER: selectedCostCenter,
                    STATUS: STATUS,
                    PAYOUT_TYPE: PAYOUT_TYPE,
                    BEGIN_DATE: BEGIN_DATE,
                    END_DATE: END_DATE,
                    COMMENTS: this.byId("idCommentsf1").getValue(),
                    CREATED_BY: this.byId("iduser").getText()
                }


                let postaddauditlogs = [{
                    "CREATED_BY": this.globalModel.userinfoo,
                    "REQUEST_MODE": "NEW",
                    "DESCRIPTION": `Payout ID ${PAYOUT_ID} has been created successfully`,
                    "OLD_VALUE": "N/A",
                    "NEW_VALUE": PAYOUT_ID
                }
                ]
                //     var oTableexp = this.byId("idexpensetable");
                //     var oTablerev = this.byId("idrevenuetable");
                //    // console.log("oTableexp", oTableexp.getItems()[1].getSelected());
                //     var oItems = oTableexp.getItems();
                //     var oItemsrev = oTablerev.getItems();
                //     var arrayexp = [];
                //     var arrayrev = [];
                //     for (let i = 0; i < oItems.length; i++) {
                //         const selectedexp = oItems[i].getSelected();
                //         arrayexp.push(selectedexp)
                //     }

                //     for (let i = 0; i < oItemsrev.length; i++) {
                //         const selectedrev = oItemsrev[i].getSelected();
                //         arrayrev.push(selectedrev);
                //     }
                //     console.log("arrayrev", arrayrev.toString().includes(false));
                //     console.log("arrayexp", arrayexp.toString().includes(false));
                // console.log("data", data);
                var that = this;
                // Send a POST request to save Payout Add data
                $.ajax({
                    url: that.URL + "/postadd",
                    type: 'POST',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    data: JSON.stringify(data),
                    contentType: 'application/json',
                    success: function (data) {
                        $.ajax({
                            url: that.URL + "/postAuditLogs",
                            type: 'POST',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
                            data: JSON.stringify(postaddauditlogs),
                            success: function (response) {
                                console.log("response", response);
                                // MessageToast.show(sTextPayoutUpdated);
                            },
                            error: function (e) {
                                // console.log("e", e);
                                console.log("e.res", e.responseText);
                            }
                        });
                        that.onPayoutadd();
                        // Clear associated data models
                        let datacost = [];
                        var oModelCost = new JSONModel(datacost);
                        that.getView().setModel(oModelCost, "oModelCost");
                        var oModelCostRevenue = new JSONModel(datacost);
                        that.getView().setModel(oModelCostRevenue, "oModelCostRevenue");
                        MessageToast.show(sTextPayoutIDcreatedsuccessfully);
                        var oTable = that.getView().byId("idTablePayout");
                        oTable.clearSelection();
 
                    },
                    error: function (e) {
                        if (e.responseText !== "") {
                            MessageBox.warning(sTextPayoutIDalreadyexist);
                        }
                    }
                });
                that.getView().getModel("oModel").refresh();
                //that.onPayoutadd();
                that.byId("payout_add").destroy();
                that.pErrorLogPopover = undefined;
            } else {
                MessageBox.warning(sTextMandatoryfieldsnotempty);
            }
        },

        /**
         * Event handler for saving Payout Add data. It collects selected expense and revenue cost centers,
         * merges them into a single array, and sends a POST request to save the Payout Add data.
         *
         * @function
         * @private
         */
        // onSavePayoutAdd: function () {
        //     var oTableExpense = this.byId("idexpensetable");
        //     var oTableRevenue = this.byId("idrevenuetable");
        //     var payoutId = this.byId("productInputpayout").getValue();
        //     var user = this.byId("iduser").getText();
        //     var sTextPayoutIDalreadyexist = this.oResourceBundle.getText("PayoutIDalreadyexist");
        //     var sTextPayoutIDcreatedsuccessfully = this.oResourceBundle.getText("PayoutIDcreatedsuccessfully");
        //     var selectedCostCenter = [];

        //     // Function to collect selected cost centers from the given table
        //     function collectSelectedCostCenters(oTable, isExpense) {
        //         var itemIndex = oTable.indexOfItem(oTable.getSelectedItem());
        //         var selectedCostCenters = [];

        //         if (itemIndex !== -1) {
        //             var oItems = oTable.getSelectedItems();
        //             for (var i = 0; i < oItems.length; i++) {
        //                 let constCenter = oItems[i].getAggregation("cells")[0].getText();
        //                 let constCenterName = oItems[i].getAggregation("cells")[1].getText();
        //                 let constCenterNameDesc = oItems[i].getAggregation("cells")[2].getValue();

        //                 if (isExpense) {
        //                     selectedCostCenters.push({
        //                         'PAYOUT_ID': payoutId,
        //                         'EXPENSE_COST_CENTER': constCenter || "",
        //                         'EXPENSE_COST_CENTER_NAME': constCenterName || "",
        //                         'EXPENSE_COST_CENTER_DESCRIPTION': constCenterNameDesc || "",
        //                         'CREATED_BY': user
        //                     });
        //                 } else {
        //                     selectedCostCenters.push({
        //                         'REVENUE_COST_CENTER': constCenter || "",
        //                         'REVENUE_COST_CENTER_NAME': constCenterName || "",
        //                         'REVENUE_COST_CENTER_DESCRIPTION': constCenterNameDesc || "",
        //                     });
        //                 }
        //             }
        //         }
        //         return selectedCostCenters;
        //     }

        //     // Collect selected expense and revenue cost centers
        //     var selectedExpenseCostCenter = collectSelectedCostCenters(oTableExpense, true);
        //     var selectedRevenueCostCenter = collectSelectedCostCenters(oTableRevenue, false);

        //     // Merge expense and revenue cost centers into a single array
        //     selectedExpenseCostCenter.forEach((expenseItem, index) => {
        //         const revenueItem = selectedRevenueCostCenter[index];
        //         const mergedItem = {
        //             ...expenseItem,
        //             ...revenueItem
        //         };
        //         selectedCostCenter.push(mergedItem);
        //     });

        //     // Prepare the data object
        //     let data = {
        //         PAYOUT_ID: payoutId,
        //         COMPANY_CODE: this.byId("addPayoutCompanySelect").getSelectedKey(),
        //         VENTURE: this.byId("expenseventure").getSelectedKey(),
        //         COST_CENTER: selectedCostCenter,
        //         STATUS: this.byId("selectstatus").getSelectedKey(),
        //         PAYOUT_TYPE: this.byId("payouttypeadd").getSelectedKey(),
        //         BEGIN_DATE: this.byId("idIssueDate11").getValue(),
        //         END_DATE: this.byId("idIssueDate22").getValue(),
        //         COMMENTS: this.byId("idCommentsf1").getValue(),
        //         CREATED_BY: this.byId("iduser").getText()
        //     };

        //    // console.log("data", data);
        //     var that = this;

        //     // Send a POST request to save Payout Add data
        //     $.ajax({
        //         url: that.URL + "/postadd",
        //         type: 'POST',
        //         headers: {
        //             auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //         },
        //         data: JSON.stringify(data),
        //         contentType: 'application/json; charset=utf-8',
        //         success: function (data) {
        //             that.onPayoutadd();
        //         },
        //         error: function (e) {
        //             if (e.responseText !== "") {
        //                 MessageBox.warning(sTextPayoutIDalreadyexist);
        //             }
        //         }
        //     });

        //     that.getView().getModel("oModel").refresh();
        //     that.onPayoutadd();
        //     that.byId("payout_add").destroy();
        //     that.pErrorLogPopover = undefined;
        //     MessageToast.show(sTextPayoutIDcreatedsuccessfully);
        // },

        /**
         * Event handler for saving Payout Add data with additional validation.
         * It checks for the combination of company code and venture before proceeding with the save operation.
         *
         * @function
         * @private
         */
        onSavePayoutAddGet: function () {
            var COMPANY_CODE = this.byId("companycodelist").getValue();
            var VENTURE = this.expenseventure;
            var that = this;
            var sTextCompanyandVenturecombination = this.oResourceBundle.getText("CompanyandVenturecombination");
            var sTextCompanyCodenotempty = this.oResourceBundle.getText("CompanyCodenotempty");

            // Validate company code and venture combination
            if (COMPANY_CODE !== "" && VENTURE !== "") {
                $.ajax({
                    url: that.URL + `/postdisplay?COMPANY_CODE='${COMPANY_CODE}'&VENTURE='${VENTURE}'`,
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    success: function (data) {
                        if (data.data.length > 0) {
                            sap.m.MessageBox.show(sTextCompanyandVenturecombination,
                                sap.m.MessageBox.Icon.QUESTION,
                                "Confirmation",
                                [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                                function (oAction) {
                                    if (oAction === sap.m.MessageBox.Action.YES) {
                                        that.onSavePayoutAdd();
                                    }
                                })
                        } else {
                            that.onSavePayoutAdd();
                        }
                    },
                    error: function (e) {
                    }
                });
            } else {
                MessageBox.warning(sTextCompanyCodenotempty);
            }
        },

        /**
         * Event handler for changing the venture in the Expense section.
         * It retrieves cost center data based on the selected venture and updates the model accordingly.
         *
         * @function
         * @private
         */
        onVentureChangeExpense: function (oEvent) {
            // Get the selected venture
            var expenseventure = oEvent.getParameters().selectedItem.getTitle();
            var expenseventurename = oEvent.getParameters().selectedItem.getInfo();
            var that = this;
            that.expenseventure = expenseventure;
            that.expenseventurename = expenseventurename;
            // Show BusyIndicator during the asynchronous operation
            BusyIndicator.show(0);

            // Simulate an asynchronous operation with a timeout
            setTimeout(function () {
                // Hide BusyIndicator after the timeout
                BusyIndicator.hide();

                // Send an AJAX request to retrieve cost center data based on the selected venture
                $.ajax({
                    url: that.URL + "/pracostcenter_cc_2022/" + expenseventure,
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false, // Note: Avoid using synchronous AJAX calls, as they can cause performance issues
                    success: function (data) {
                        that.byId("expensevenutelist").setValue(expenseventure);
                        // Update the model with the retrieved cost center data
                        var oModelCost = new JSONModel(data.data);
                        oModelCost.setSizeLimit(500);
                        that.getView().setModel(oModelCost, "oModelCost");
                    },
                    error: function (e) {
                    }
                });
            });
        },

        /**
         * Event handler for changing the venture in the Revenue section.
         * It retrieves cost center data based on the selected venture and updates the model accordingly.
         *
         * @function
         * @private
         */
        onVentureChangeRevenue: function (oEvent) {
            // Get the selected venture
            var revenueventure = oEvent.getParameters().selectedItem.getTitle();
            var revenueventurename = oEvent.getParameters().selectedItem.getInfo();
            var that = this;
            that.revenueventure = revenueventure;
            that.revenueventurename = revenueventurename;
            // Show BusyIndicator during the asynchronous operation
            BusyIndicator.show(0);

            // Simulate an asynchronous operation with a timeout
            setTimeout(function () {
                // Hide BusyIndicator after the timeout
                BusyIndicator.hide();

                // Send an AJAX request to retrieve cost center data based on the selected venture
                $.ajax({
                    url: that.URL + "/pracostcenter_cc_2022/" + revenueventure,
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false, // Note: Avoid using synchronous AJAX calls, as they can cause performance issues
                    success: function (data) {
                        that.byId("revenuevenutelist").setValue(revenueventure);
                        // Update the model with the retrieved cost center data
                        var oModelCostRevenue = new JSONModel(data.data);
                        that.getView().setModel(oModelCostRevenue, "oModelCostRevenue");
                    },
                    error: function (e) {
                    }
                });
            });
        },

        /**
         * Event handler for handling radio button press.
         * It toggles between Expense and Revenue views based on the selected state of the radio button.
         *
         * @function
         * @param {sap.ui.base.Event} oEvent - Event object containing information about the radio button press.
         * @private
         */
        onpressradio: function (oEvent) {
            // Get the selected state of the radio button
            this.checkbox = oEvent.getParameters().selected;

            // Check if the radio button is selected
            if (this.checkbox === true) {
                // Set the MultiSelect mode for the Expense table
                this.byId("idexpensetable").setMode("MultiSelect");
                // Enable the Revenue section
                this.byId("idrevenue").setEnabled(false);
                // Set the visibility of the Revenue section
                this.byId("revenue").setVisible(false);
                // Set the visibility of the Save button
                this.byId("save").setVisible(true);
            } else {
                // Set the MultiSelect mode for the Expense table
                this.byId("idexpensetable").setMode("MultiSelect");
                // Disable the Revenue section
                this.byId("idrevenue").setEnabled(false);
                // Set the visibility of the Revenue section
                this.byId("revenue").setVisible(true);
                // Set the visibility of the Save button
                this.byId("save").setVisible(true); // Note: This line was the same in both branches, please review if intended
            }
        },

        /**
         * Event handler for viewing the summary.
         * It checks if a payout ID is selected and opens a dialog to display the summary.
         *
         * @function
         * @private
         */
        onViewSummary: function () {
            // Get the translated text for the message
            var sTextSelect = this.oResourceBundle.getText("Pleaseselectthelineitem");

            // Get the payout ID from the global model
            var payoutID = this.globalModel.PayoutProvison;

            // Check if a payout ID is selected
            if (payoutID !== " ") {
                var oView = this.getView();
                var that = this;

                // Load the view summary fragment asynchronously
                if (!that.pErrorLogPopover) {
                    that.pErrorLogPopover = Fragment.load({
                        id: oView.getId(),
                        name: "payoutdev.view.payout_viewsummary",
                        controller: that
                    }).then(function (oDialog) {
                        // Add the dialog as a dependent to the view
                        oView.addDependent(oDialog);
                        return oDialog;
                    });
                }

                // Open the view summary dialog
                that.pErrorLogPopover.then(function (oDialog) {
                    oDialog.open();
                });
            } else {
                // Display a warning message if no payout ID is selected
                MessageBox.warning(sTextSelect);
            }
        },

        /**
         * Event handler for closing the view summary dialog.
         *
         * @function
         * @private
         */
        onCloseviewsummary: function () {
            // Destroy the view summary fragment
            this.byId("payout_viewsummary").destroy();
            this.pErrorLogPopover = undefined;
        },

        /**
         * Event handler for navigating to the balance adjustment page.
         * It checks if a payout ID is selected and navigates to the "RouteBalance_adj" route.
         *
         * @function
         * @private
         */
        onPayoutBalAdjNew: function () {
            // Get the translated text for the message
            var sTextSelect = this.oResourceBundle.getText("Pleaseselectthelineitem");

            // Get the payout ID from the global model
            var payoutId = this.globalModel.payoutID_Provision;

            // Check if a payout ID is selected
            if (payoutId !== "") {
                // Get the router and navigate to the "RouteBalance_adj" route
                var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
                oRouter.navTo("RouteBalance_adj");
            } else {
                // Display a warning message if no payout ID is selected
                MessageBox.warning(sTextSelect);
            }
        },

        /**
         * Event handler for displaying a form.
         * It opens a new browser window to display a form using a specific URL.
         *
         * @function
         * @private
         */
        onDisplayForm: function () {
            // Open a new browser window to display the form
            window.open('https://sierradigitalinc.jp10.hcs.cloud.sap/sap/fpa/ui/tenants/ae599/bo/story/4A2189851A0D89BADEE1E146B171E998', "_blank");


            //   var baseUrl = "https://sierra-fiori-dev.launchpad.cfapps.us10.hana.ondemand.com/site?siteId=e31b3af2-a5ab-4925-8d8f-78b35fd84162#Delivery_Network_Navigator-Display?sap-ui-app-id-hint=saas_approuter_sierra.deliverynetworknavigator"; // Replace this with your URL
            //   var params = {
            //     DNN: "1",
            //     EffDate: "2023-01-01"
            //   };

            //   var urlWithParams = baseUrl + "?" + Object.keys(params).map(key => key + "=" + encodeURIComponent(params[key])).join("&");

            //   window.open(urlWithParams, "_blank");
        },

        // onDisplayForm: function () {
        //     var sTextSelect = this.oResourceBundle.getText("Pleaseselectthelineitem");
        //     var payoutId = this.globalModel.payoutID_Provision;
        //     if (payoutId !== "") {
        //         window.open('https://sierradigitalinc.jp10.hcs.cloud.sap/sap/fpa/ui/tenants/ae599/bo/story/6561A8760694E7FBC0BBEBEF1E8340D?f01Model=t.K:Cifb1l1r0dkj3rc667768pegl7c&f01Dim=PAYOUT_ID&f01Val=' + "%5B%22" + payoutId + "%22%5D", "_blank")
        //     } else {
        //         MessageBox.warning(sTextSelect);
        //     }
        // },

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

        onExpenseVenuture: function (oEvent) {
            var oView = this.getView();
            this._sInputId = oEvent.getSource().getId();

            // create value help dialog
            if (!this._pValueHelpDialog) {
                this._pValueHelpDialog = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.expense_venture_list",
                    controller: this
                }).then(function (oValueHelpDialog) {
                    oView.addDependent(oValueHelpDialog);
                    return oValueHelpDialog;
                });
            }

            // open value help dialog
            this._pValueHelpDialog.then(function (oValueHelpDialog) {
                oValueHelpDialog.open();
            });
        },

        onRevenueVenuture: function (oEvent) {
            var oView = this.getView();
            this._sInputId = oEvent.getSource().getId();

            // create value help dialog
            if (!this._pValueHelpDialog1) {
                this._pValueHelpDialog1 = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.revenue_venture_list",
                    controller: this
                }).then(function (oValueHelpDialog) {
                    oView.addDependent(oValueHelpDialog);
                    return oValueHelpDialog;
                });
            }

            // open value help dialog
            this._pValueHelpDialog1.then(function (oValueHelpDialog) {
                oValueHelpDialog.open();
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

        _handleValueHelpSearch: function (oEvent) {
            var sValue = oEvent.getParameter("value");
            var oFilter2 = new Filter("JointVenture", FilterOperator.Contains, sValue)
            var oFilter1 = new Filter("JointVentureName", FilterOperator.Contains, sValue);
            var oFilter = new Filter({
                filters: [oFilter1, oFilter2]
            });

            // oItemsBinding.filter(oFilter, true);
            oEvent.getSource().getBinding("items").filter(oFilter, true);
        },

        _handleValueHelpClose: function (oEvent) {
            var oSelectedItem = oEvent.getParameter("selectedItem");
            if (oSelectedItem) {
                var productInput = this.byId(this._sInputId);
                productInput.setValue(oSelectedItem.getTitle());
            }
            oEvent.getSource().getBinding("items").filter([]);
        },

        onPayoutList: function (oEvent) {
            var oView = this.getView();
            this._sInputId = oEvent.getSource().getId();

            // create value help dialog
            if (!this._pValueHelpDialogg) {
                this._pValueHelpDialogg = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.payoutid",
                    controller: this
                }).then(function (oValueHelpDialog) {
                    oView.addDependent(oValueHelpDialog);
                    return oValueHelpDialog;
                });
            }

            // open value help dialog
            this._pValueHelpDialogg.then(function (oValueHelpDialog) {
                oValueHelpDialog.open();
            });
        },

        onselectpayoutid: function (oEvent) {
            // var payoutid = oEvent.getParameters().selectedItem.getTitle();
            let payoutIds = oEvent.getParameters().selectedItems;
            let payoutId = [];
            for (let i = 0; i < payoutIds.length; i++) {
                const process = payoutIds[i].getTitle();
                payoutId.push(process);
            }
            this.payoutId = payoutId;
            this.payoutids = payoutId.toString().split(',').join(', ');
            // console.log("payoutidss", outputvalue);
            //  this.byId("payoutid").setValue(this.outputvalue);
            this.byId("payoutid").setValue(this.payoutids);
        },

        _handleValueHelpSearchPayoutID: function (oEvent) {
            var sValue = oEvent.getParameter("value");
            var oFilter2 = new Filter("PAYOUT_ID", FilterOperator.Contains, sValue)
            var oFilter1 = new Filter("PAYOUT_ID", FilterOperator.Contains, sValue);
            var oFilter = new Filter({
                filters: [oFilter1, oFilter2]
            });

            oEvent.getSource().getBinding("items").filter(oFilter, true);
        },

        /**
         * Event handler for pressing the "Payout Add" button.
         * It initializes and loads data for the Payout Add page, including Payout Types and Status.
         *
         * @function
         * @private
         */
        onPressPayoutAdd: function () {
            var that = this;
            that.globalModel = that.getOwnerComponent().getModel("globalModel");
            var oModel = new JSONModel(that.globalModel);
            oModel.setSizeLimit(500);
            that.getView().setModel(oModel, "oModel");
            that.onLoadData();
            // // Fetch Payout Types
            // jQuery.ajax({
            //     type: "GET",
            //     contentType: "application/json",
            //     headers: {
            //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            //     },
            //     url: that.URL + "/typedisplay",
            //     dataType: "json",
            //     async: true,
            //     success: function (data) {
            //         that.globalModel.PayoutAddPayoutType = data;
            //         var oModelPayoutType = new JSONModel(data);
            //         oModelPayoutType.setSizeLimit(500);
            //         that.getView().setModel(oModelPayoutType, "oModelPayoutType");
            //     },
            //     error: function (e) {
            //     },
            // });

            // // Fetch Payout Status
            // jQuery.ajax({
            //     type: "GET",
            //     contentType: "application/json",
            //     headers: {
            //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
            //     },
            //     url: that.URL + "/statusdisplay",
            //     dataType: "json",
            //     async: true,
            //     success: function (data) {
            //         that.globalModel.PayoutAddStatus = data;
            //         var oModelStatus = new JSONModel(data);
            //         oModelStatus.setSizeLimit(500);
            //         that.getView().setModel(oModelStatus, "oModelStatus");
            //     },
            //     error: function (e) {
            //     },
            // });

            var oView = this.getView();
            var that = this;
            if (!that.pErrorLogPopover) {
                that.pErrorLogPopover = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.payout_add",
                    controller: that
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }
            that.pErrorLogPopover.then(function (oDialog) {
                oDialog.open();
            });

            let datacost = [];
            var oModelCost = new JSONModel(datacost);
            that.getView().setModel(oModelCost, "oModelCost");
            var oModelCostRevenue = new JSONModel(datacost);
            that.getView().setModel(oModelCostRevenue, "oModelCostRevenue");
        },

        /**
         * Event handler for closing the Payout Add dialog.
         * Destroys the dialog and clears associated data models.
         *
         * @function
         * @private
         */
        onClosePayoutAdd: function () {
            this.byId("payout_add").destroy();
            this.pErrorLogPopover = undefined;

            // Clear associated data models
            let data = [];
            var oModelCost = new JSONModel(data);
            this.getView().setModel(oModelCost, "oModelCost");
            var oModelCostRevenue = new JSONModel(data);
            this.getView().setModel(oModelCostRevenue, "oModelCostRevenue");
        },

        handleChange: function () {
            this.byId("iddatepic").setValueState("None");
            this.byId("iddatepic").setValueStateText("");

            var len = this.byId("iddatepic").getValue();
            if (len == 0) {
                this.byId("iddatepic").setValueState("Warning");
                this.byId("iddatepic").setValueStateText("Adjustment dates must be within the payout period");
            }
        },

        /**
         * Loads balance adjustment data for the selected payout.
         * Updates the global model and refreshes the view model.
         *
         * @function
         * @private
         */
        onLoadpayoutBaladj: function () {
            var payout_ID = this.globalModel.PayoutProvison;
            var that = this;

            // Get and refresh the global model
            that.globalModel = that.getOwnerComponent().getModel("globalModel");
            var oModel = new JSONModel(that.globalModel);
            oModel.setSizeLimit(500);
            that.getView().setModel(oModel, "oModel");
            that.getView().getModel("oModel").refresh();

            // Show BusyIndicator during the asynchronous operation
            BusyIndicator.show(0);

            // Simulate an asynchronous operation with a timeout
            setTimeout(function () {
                // Hide BusyIndicator after the timeout
                BusyIndicator.hide();
                // Fetch balance adjustment data for the selected payout
                $.ajax({
                    url: that.URL + `/getBalanceAdjustmentNew?PAYOUT_ID='${payout_ID}'`,
                    type: 'GET',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        that.globalModel.LoadBaladj = data.data;

                        // Calculate total adjustable amount
                        var adjustableAmount = that.globalModel.LoadBaladj.map(item => Number(item.ADJUSTMENT_AMOUNT));
                        var TotaladjustmentAmount = adjustableAmount.reduce((total, amount) => total + amount, 0);
                        that.globalModel.LoadBaladj1 = TotaladjustmentAmount;

                        // Format adjustment dates
                        that.globalModel.LoadBaladj.forEach(element => {
                            if (element.ADJUSTMENT_DATE) {
                                var date = element.ADJUSTMENT_DATE.toString();
                                var dataArray = date.split('-');
                                var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                                element.ADJUSTMENT_DATE_FORMAT = format.toString();
                            } else {
                                element.ADJUSTMENT_DATE_FORMAT = '';
                            }

                            if (element.ADJUSTMENT_AMOUNT) {
                                let amount = element.ADJUSTMENT_AMOUNT
                                // Convert amount to number if it's not already
                                amount = parseFloat(amount); // Or use parseInt() if you want integer values

                                let formattedAmount = amount.toFixed(2);
                                element.ADJUSTMENT_AMOUNT = formattedAmount;
                            }
                        });

                        var oModelBal = new JSONModel(that.globalModel.LoadBaladj);
                        that.getView().setModel(oModelBal, "oModelBal");
                        that.getView().getModel("oModelBal").setProperty("LoadBaladj")
                        //  console.log("oModelBal", oModelBal);

                        that.getView().getModel("oModel").refresh();
                    },
                    error: function (e) {
                        // Handle error
                    }
                });
            });
        },

        /**
         * Displays the balance adjustment fragment for the selected payout.
         * If a payout is selected, loads balance adjustment data and opens the fragment.
         *
         * @function
         * @private
         */
        onPayoutBalAdj: function () {
            var sTextSelect = this.oResourceBundle.getText("Pleaseselectthelineitem");
            var payoutID = this.globalModel.PayoutProvison;
            if (payoutID !== " ") {
                // Load balance adjustment data
                this.onLoadpayoutBaladj();

                var oView = this.getView();
                var that = this;

                // Open the balance adjustment fragment
                if (!that.pErrorLogPopover) {
                    that.pErrorLogPopover = Fragment.load({
                        id: oView.getId(),
                        name: "payoutdev.view.payout_baladj",
                        controller: that
                    }).then(function (oDialog) {
                        oView.addDependent(oDialog);
                        return oDialog;
                    });
                }

                that.pErrorLogPopover.then(function (oDialog) {
                    oDialog.open();
                });

                let empty = [];
                var oModelBal = new JSONModel(empty);
                that.getView().setModel(oModelBal, "oModelBal");
                that.getView().getModel("oModel").setProperty("/BalanceAdjustmentData", []);
            } else {
                MessageBox.warning(sTextSelect);
            }
        },

        /**
         * Closes the balance adjustment fragment.
         *
         * @function
         * @private
         */
        onCancelBalAdj: function () {
            this.byId("payout_baladj").destroy();
            this.pErrorLogPopover = undefined;
        },

        /**
         * Navigates to the payout provision page for the selected payout.
         *
         * @function
         * @private
         */
        onPayoutProvisions: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RoutePayoutProvisionPage", {
                payoutid: this.globalModel.payoutviewsummary.payoutID
            });
        },

        /**
         * Adds a new line item for balance adjustment.
         *
         * @function
         * @private
         */
        onAddLineItem: function () {
            var AdjustmentDate = new Date(this.byId("iddatepic").getValue());
            var month = AdjustmentDate.getMonth() + 1;
            var formatMonth = month.toString().length > 1 ? month : "0" + month;
            var formattedAdjDate = AdjustmentDate.getFullYear() + '-' + formatMonth + '-' + ("0" + AdjustmentDate.getDate()).slice(-2);
            let amount = this.byId("inid2").getValue();
            let oldvalue = this.byId("getoldvalue").getText();
            var data = [{
                PAYOUT_ID: this.byId("idtxtpay2").getText(),
                PROVISION_GROUP: this.byId("provision").getValue(),
                ADJUSTMENT_REASON_CODE: this.byId("reasoncode").getValue(),
                ADJUSTMENT_DATE: formattedAdjDate,
                ADJUSTMENT_AMOUNT: this.byId("inid2").getValue(),
                DESCRIPTION: this.byId("inid1").getValue(),
                // CREATED_BY: this.globalModel.userinfoo
            }];

            var that = this;
            // let total = amount + oldvalue;

            // Convert strings to numbers using the unary plus operator
            let amountNumber = +amount;
            let oldValueNumber = +oldvalue;

            // Add the numeric values
            let total = amountNumber + oldValueNumber;
            let oPayLoad = {
                sMode: "NEW",
                sDescription: `The Balance Adjustment amount of ${amount} has been manually created for Payout ID ${that.globalModel.PayoutProvison}`,
                sOldValue: oldvalue,
                sNewValue: total,
            };
            $.ajax({
                url: that.URL + `/postBalanceAdjustmentNew?CREATED_BY=${that.globalModel.userinfoo}`,
                type: 'POST',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                data: JSON.stringify(data),
                contentType: 'application/json; charset=utf-8',
                success: function (data) {
                    that.onLoadpayoutBaladj();
                    that.byId("reasoncode").setValue("");
                    that.byId("provision").setValue("");
                    that.byId("iddatepic").setValue("");
                    that.byId("inid1").setValue("");
                    that.byId("inid2").setValue("");
                    that.getView().getModel("oModel").refresh();

                    that.onPostAuditLogs(oPayLoad)
                },
                error: function (e) {
                }
            });
            that.getView().getModel("oModel").refresh();
        },

        onLoadCompanyCode: function () {
            let that = this;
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
                    that.globalModel.odatacompanycode = data.data
                    var oModelPayoutCompanyName = new JSONModel(data);
                    that.getView().setModel(oModelPayoutCompanyName, "oModelPayoutCompanyName");
                },
                error: function (e) {
                },
            });
        },

        /**
         * Loads data for the payout, including cost centers, payout types, statuses, company names, and filters.
         *
         * @function
         * @private
         */
        onLoadData: function () {
            var that = this;
            // Show BusyIndicator during the asynchronous operation
            BusyIndicator.show(0);

            // Simulate an asynchronous operation with a timeout
            setTimeout(function () {
                // Hide BusyIndicator after the timeout
                BusyIndicator.hide();
                // // Load payout cost centers
                // jQuery.ajax({
                //     type: "GET",
                //     headers: {
                //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                //     },
                //     contentType: "application/json",
                //     url: that.URL + "/payoutcostcenterdisplay",
                //     dataType: "json",
                //     async: false,
                //     success: function (data) {
                //         that.globalModel.PayoutCostcenterall = data;
                //     },
                //     error: function (e) {
                //     },
                // });

                // Load payout types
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
                        that.globalModel.PayoutAddPayoutType = data;
                        var oModelPayoutType = new JSONModel(data);
                        that.getView().setModel(oModelPayoutType, "oModelPayoutType");
                    },
                    error: function (e) {
                    },
                });

                // Load statuses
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
                        that.globalModel.PayoutAddStatus = data;
                        var oModelStatus = new JSONModel(data);
                        that.getView().setModel(oModelStatus, "oModelStatus");
                    },
                    error: function (e) {
                    },
                });



                // // Load filters
                // jQuery.ajax({
                //     type: "GET",
                //     headers: {
                //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                //     },
                //     contentType: "application/json",
                //     url: that.URL + "/payoutfilterdisplay",
                //     dataType: "json",
                //     async: true,
                //     success: function (data) {
                //         that.globalModel.PayoutFilterAll = data;
                //         var oModelPayoutfilter = new JSONModel(data);
                //         oModelPayoutfilter.setSizeLimit(data.PAYOUT_ID.length);
                //                         that.getView().setModel(oModelPayoutfilter, "oModelPayoutfilter");
                //     },
                //     error: function (e) {
                //     },
                // });
            });
        },

        /**
         * Opens the filter dialog for configuring payout filters.
         *
         * @function
         * @private
         */
        onPressfilter: function () {
            var oView = this.getView();
            var that = this;

            // Show BusyIndicator during the asynchronous operation
            BusyIndicator.show(0);

            // Simulate an asynchronous operation with a timeout
            setTimeout(function () {
                // Hide BusyIndicator after the timeout
                BusyIndicator.hide();
                // Load payout cost centers
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/payoutcostcenterdisplay",
                    dataType: "json",
                    async: true,
                    success: function (data) {
                        that.globalModel.PayoutCostcenterall = data;
                    },
                    error: function (e) {
                    },
                });

                // Load filters
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/payoutfilterdisplay",
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        that.globalModel.PayoutFilterAll = data;
                        var oModelPayoutfilter = new JSONModel(data);
                        oModelPayoutfilter.setSizeLimit(data.PAYOUT_ID.length);
                        that.getView().setModel(oModelPayoutfilter, "oModelPayoutfilter");
                        console.log("oModelPayoutfilter", oModelPayoutfilter);
                    },
                    error: function (e) {
                    },
                });
            });
            if (!that.pErrorLogPopover) {
                that.pErrorLogPopover = Fragment.load({
                    id: oView.getId(),
                    name: "payoutdev.view.payout_filter",
                    controller: that
                }).then(function (oDialog) {
                    // Set selected values if available in global model
                    if (that.globalModel.payoutidd !== "") {
                        that.byId("payoutid").setValue(that.globalModel.payoutidd);
                    }
                    if (that.globalModel.CompanyCodeFilter !== "") {
                        that.byId("addPayoutCompanySelect").setSelectedKey(that.globalModel.CompanyCodeFilter);
                    }
                    if (that.globalModel.VentureFilter !== "") {
                        that.byId("ventureselect").setSelectedKey(that.globalModel.VentureFilter);
                    }
                    if (that.globalModel.RevenueVentureFilter !== "") {
                        that.byId("venturerevenue").setSelectedKey(that.globalModel.RevenueVentureFilter);
                    }
                    if (that.globalModel.PayoutCostcenter3 !== "") {
                        that.byId("costcenter_filter").setSelectedKey(that.globalModel.PayoutCostcenter3);
                    }
                    if (that.globalModel.StatusFilter !== "") {
                        that.byId("selectstatussel").setSelectedKey(that.globalModel.StatusFilter);
                    }
                    if (that.globalModel.TypeFilter !== "") {
                        that.byId("payouttypesel").setSelectedKey(that.globalModel.TypeFilter);
                    }
                    // Set selected dates if available in global model
                    if (that.globalModel.StartDateFilter !== "") {
                        that.byId("idIssueDate1").setValue(that.globalModel.StartDateFilter);
                    }
                    if (that.globalModel.EndDateFilter !== "") {
                        that.byId("idIssueDate2").setValue(that.globalModel.EndDateFilter);
                    }

                    if (that.joafilter !== "") {
                        that.byId("joafilter").setSelectedKey(that.joafilter);
                    }
                    if (that.countryfilter !== "") {
                        that.byId("countryfilter").setSelectedKey(that.countryfilter);
                    }
                    if (that.statefilter !== "") {
                        that.byId("statefilter").setSelectedKey(that.statefilter);
                    }
                    if (that.countyfilter !== "") {
                        that.byId("countyfilter").setSelectedKey(that.countyfilter);
                    }
                    if (that.wellfilter !== "") {
                        that.byId("wellfilter").setSelectedKey(that.wellfilter);
                    }

                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }

            that.pErrorLogPopover.then(function (oDialog) {
                oDialog.open();
            });
        },

        /**
         * Closes the filter dialog.
         *
         * @function
         * @private
         */
        onCancelfilter: function () {
            this.byId("payout_filter").destroy();
            this.pErrorLogPopover = undefined;
        },

        /**
         * Resets the payout filters to default values.
         *
         * @function
         * @private
         */
        onResetfilter: function () {
            var sTextFiltersReset = this.oResourceBundle.getText("FiltersReset");
            var sTextShowing = this.oResourceBundle.getText("Showing");
            var oTable = this.byId("idTablePayout");
            var oItemsBinding = oTable.getBinding("rows");
            var oFilter = [];
            oItemsBinding.filter(oFilter);

            this.onPayoutadd();
            MessageToast.show(sTextFiltersReset);
            var count = this.byId("idTablePayout").getBinding("rows").getLength();
            var id = this.byId("idset").setText(sTextShowing + count + "/" + this.globalModel.PayoutTableDataCount);
        },

        /**
         * Saves the edited payout details.
         *
         * @function
         * @private
         */
        onSaveEdit: function () {
            var that = this;
            var payoutID = that.globalModel.PayoutProvison;
            var sTextUpdateConfirm = this.oResourceBundle.getText("UpdateConfirmPayout");
            var sTextPayoutUpdated = this.oResourceBundle.getText("PayoutUpdated");
            var sTextMandatoryfieldsnotempty = this.oResourceBundle.getText("Mandatoryfieldsnotempty");
        

            var expenseventure = that.globalModel.VentureProvison;
            var revenueventure = that.globalModel.payoutviewsummary.revenueventure;
            // if (expenseventure !== revenueventure) {
            var oTable = this.byId("ideditexp");
            var itemIndex = oTable.indexOfItem(oTable.getSelectedItem());
            var selectedExpenseCostCenter = [];
            let newexpensecostcenter = []
            // Function to collect selected Expense cost centers from the given table
            if (itemIndex !== -1) {
                var oItems = oTable.getSelectedItems();
                for (var i = 0; i < oItems.length; i++) {
                    let constCenter = oItems[i].getAggregation("cells")[0].getText();
                    let constCenterName = oItems[i].getAggregation("cells")[1].getText();
                    let constCenterNameDesc = oItems[i].getAggregation("cells")[2].getValue();
                    newexpensecostcenter.push(constCenter)
                    selectedExpenseCostCenter.push({
                        'PAYOUT_ID': payoutID,
                        'EXPENSE_COST_CENTER': constCenter,
                        'EXPENSE_COST_CENTER_NAME': constCenterName,
                        'EXPENSE_COST_CENTER_DESCRIPTION': constCenterNameDesc,
                        'CREATED_BY': this.byId("iduser").getText()
                    });
                }
            }

            var oTable = this.byId("ideditrev");
            var itemIndex = oTable.indexOfItem(oTable.getSelectedItem());
            var selectedrevenueCostCenter = [];
            let newrevenuecostcenter = []
            // Function to collect selected Revenue cost centers from the given table
            if (itemIndex !== -1) {
                var oItems = oTable.getSelectedItems();
                for (var i = 0; i < oItems.length; i++) {
                    let constCenter = oItems[i].getAggregation("cells")[0].getText();
                    let constCenterName = oItems[i].getAggregation("cells")[1].getText();
                    let constCenterNameDesc = oItems[i].getAggregation("cells")[2].getValue();
                    newrevenuecostcenter.push(constCenter)
                    selectedrevenueCostCenter.push({
                        'PAYOUT_ID': payoutID,
                        'REVENUE_COST_CENTER': constCenter,
                        'REVENUE_COST_CENTER_NAME': constCenterName,
                        'REVENUE_COST_CENTER_DESCRIPTION': constCenterNameDesc,
                        'CREATED_BY': this.byId("iduser").getText()
                    });
                }
            }
            var selectedCostCenter = [];
            // Merge expense and revenue cost centers into a single array
            if (selectedExpenseCostCenter.length >= selectedrevenueCostCenter.length) {
                selectedExpenseCostCenter.forEach((expenseItem, index) => {
                    const revenueItem = selectedrevenueCostCenter[index];

                    const mergedItem = {
                        ...expenseItem,
                        ...revenueItem
                    };

                    selectedCostCenter.push(mergedItem);
                });
            } else {
                selectedrevenueCostCenter.forEach((revenueItem, index) => {
                    const expenseItem = selectedExpenseCostCenter[index];

                    const mergedItem = {
                        ...revenueItem,
                        ...expenseItem
                    };

                    selectedCostCenter.push(mergedItem);
                });
            }

            // } else {
            //     var oTable = this.byId("ideditexp");
            // var itemIndex = oTable.indexOfItem(oTable.getSelectedItem());
            // var selectedCostCenter = [];
            // if (itemIndex !== -1) {
            //     var oItems = oTable.getSelectedItems();
            //     for (var i = 0; i < oItems.length; i++) {
            //         let constCenter = oItems[i].getAggregation("cells")[0].getText();
            //         let constCenterName = oItems[i].getAggregation("cells")[1].getText();
            //         let constCenterNameDesc = oItems[i].getAggregation("cells")[2].getValue();
            //         selectedCostCenter.push({
            //             'PAYOUT_ID': payoutID,
            //             'EXPENSE_COST_CENTER': constCenter,
            //             'EXPENSE_COST_CENTER_NAME': constCenterName,
            //             'EXPENSE_COST_CENTER_DESCRIPTION': constCenterNameDesc,
            //             "REVENUE_COST_CENTER": constCenter,
            //             "REVENUE_COST_CENTER_NAME": constCenterName,
            //             "REVENUE_COST_CENTER_DESCRIPTION": constCenterNameDesc,
            //             'CREATED_BY': this.byId("iduser").getText()
            //         });
            //     }
            // }}

            var oTableexp = this.byId("ideditexp");
            var oTablerev = this.byId("ideditrev");
            var oItems = oTableexp.getItems();
            var oItemsrev = oTablerev.getItems();
            var arrayexp = [];
            var arrayrev = [];
            for (let i = 0; i < oItems.length; i++) {
                const selectedexp = oItems[i].getSelected();
                arrayexp.push(selectedexp)
            }
            for (let i = 0; i < oItemsrev.length; i++) {
                const selectedrev = oItemsrev[i].getSelected();
                arrayrev.push(selectedrev);
            }
            var costcenterexp = arrayexp.toString().includes(true);
            var costcenterrev = arrayrev.toString().includes(true);
            // Extract and format dates

            var BEGIN_DATE = this.byId("idBeginview").getValue();
            var dataArray = BEGIN_DATE.split('/');
            var START_DATE = dataArray[2] + '/' + dataArray[0] + '/' + dataArray[1];
            var END_DATE = this.byId("idEndview").getValue();
            var dataArray = END_DATE.split('-');
            var END_DATE = dataArray[2] + '/' + dataArray[0] + '/' + dataArray[1];
            var AFE_ID = this.byId("idafidedit").getValue()
            var AFE_DESCRIPTION = this.byId("idafidescription").getValue()
            //  let STATUS= that.byId("selectstatus").getSelectedKey();
            let PAYOUT_TYPE = this.byId("payouttypeadd").getSelectedKey();
            // Prepare form data
            if (PAYOUT_TYPE !== "" && BEGIN_DATE !== "") {
                if (that.olddata.bdate == BEGIN_DATE) {
                let formData = {
                    requestBody: {
                        //  STATUS,
                        PAYOUT_TYPE,
                        // COMPANY_CODE: this.companycode,
                        // COMPANY_CODE_DESCRIPTION: this.companycodename,
                        //  EXPENSE_VENTURE: this.expenseventure,
                        //  REVENUE_VENTURE: this.revenueventure,
                        //  EXPENSE_VENTURE_DESCRIPTION: this.expenseventurename,
                        //  REVENUE_VENTURE_DESCRIPTION: this.revenueventurename,
                        // REPORTING_FREQUENCY: this.byId("reportingfrequencyadd").getSelectedKey(),
                        BEGIN_DATE: START_DATE,
                        // END_DATE: END_DATE,
                        COMMENTS: this.byId("idCommentsview").getValue(),
                        UPDATED_BY: that.globalModel.userinfoo

                    }
                };
                let apiformdata = {
                    requestBody: {
                        AFE_ID: AFE_ID,
                        AFE_DESCRIPTION: AFE_DESCRIPTION
                    }
                };
                let olddatapayoutType = that.payoutType
                let olddatabdate = that.bdate
                let olddatacomments = that.comments
                // console.log("olddata", olddatapayoutType, olddatabdate, olddatacomments);
                let postauditlogs = [{
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Expense Cost Center for Payout ID ${payoutID} has been updated`,
                    "OLD_VALUE": that.expensecostcenter,
                    "NEW_VALUE": newexpensecostcenter
                }, {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Revenue Cost Center for Payout ID ${payoutID} has been updated`,
                    "OLD_VALUE": that.revenuecostcenter,
                    "NEW_VALUE": newrevenuecostcenter
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Payout Type for Payout ID ${payoutID} has been updated`,
                    "OLD_VALUE": olddatapayoutType,
                    "NEW_VALUE": PAYOUT_TYPE
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Comment for Payout ID ${payoutID} has been updated`,
                    "OLD_VALUE": olddatacomments,
                    "NEW_VALUE": that.byId("idCommentsview").getValue()
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `Begin Date for Payout ID ${payoutID} as been updated`,
                    "OLD_VALUE": olddatabdate,
                    "NEW_VALUE": BEGIN_DATE
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `AFE ID for Payout ID ${payoutID} as been updated`,
                    "OLD_VALUE": that.AFEID,
                    "NEW_VALUE": AFE_ID
                },
                {
                    "CREATED_BY": that.globalModel.userinfoo,
                    "REQUEST_MODE": "UPDATE",
                    "DESCRIPTION": `AFE Description for Payout ID ${payoutID} as been updated`,
                    "OLD_VALUE": that.AFEdesc,
                    "NEW_VALUE": AFE_DESCRIPTION
                },
                ]
                postauditlogs = postauditlogs.filter(log => log.OLD_VALUE !== log.NEW_VALUE);
                // console.log(postauditlogs);
                // Display confirmation dialog
                sap.m.MessageBox.show(sTextUpdateConfirm,
                    sap.m.MessageBox.Icon.QUESTION,
                    "Confirmation",
                    [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                    function (oAction) {
                        if (oAction === sap.m.MessageBox.Action.YES) {
                            // Perform AJAX call to update payout details
                            $.ajax({
                                url: that.URL + "/postupdate?PAYOUT_ID=" + payoutID,
                                type: 'PUT',
                                headers: {
                                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                },
                                contentType: 'application/json; charset=utf-8',
                                dataType: 'json',
                                data: JSON.stringify(formData),
                                success: function (response) {
                                    that.onPayoutadd();
                                    $.ajax({
                                        url: that.URL + "/costadd",
                                        type: 'POST',
                                        headers: {
                                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                        },
                                        contentType: 'application/json; charset=utf-8',
                                        dataType: 'json',
                                        data: JSON.stringify(selectedCostCenter),
                                        success: function (response) {
                                            that.onLoadCostCenterPayoutViewSummary_BTP();
                                            MessageToast.show(sTextPayoutUpdated);
                                            if (that.AFEID != AFE_ID || that.AFEdesc != AFE_DESCRIPTION) {
                                                // Perform AJAX call to update payout details
                                                $.ajax({
                                                    url: that.URL + "/postafeupdate?PAYOUT_ID=" + payoutID,
                                                    type: 'PUT',
                                                    headers: {
                                                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                                    },
                                                    contentType: 'application/json; charset=utf-8',
                                                    dataType: 'json',
                                                    data: JSON.stringify(apiformdata),
                                                    success: function (response) {
                                                        console.log("response", response);
                                                    },
                                                    error: function (e) {
                                                        console.log("error", e);
                                                    }
                                                });
                                            }
                                        },
                                        error: function (e) {
                                            console.log("e", e);
                                            console.log("e.res", e.responseText);
                                        }
                                    });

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
                                            console.log("response", response);
                                            // MessageToast.show(sTextPayoutUpdated);
                                        },
                                        error: function (e) {
                                            console.log("e", e);
                                            console.log("e.res", e.responseText);
                                        }
                                    });
                                },
                                error: function (e) {
                                }
                            });
                            // Destroy the edit dialog
                            that.byId("payout_edit").destroy();
                            that.pErrorLogPopover = undefined;
                        }
                    });
                } else {
                     // Show confirmation dialog
                     sap.m.MessageBox.warning(
                        "The Payout Begin date has been updated. Please make sure the corresponding Provision Group date is accurate.",
                        {
                            title: "Warning",
                            onClose: function () {
                                let formData = {
                                    requestBody: {
                                        PAYOUT_TYPE,
                                        BEGIN_DATE: START_DATE,
                                        COMMENTS: that.byId("idCommentsview").getValue(),
                                        UPDATED_BY: that.globalModel.userinfoo
                                    }
                                };
                                let apiformdata = {
                                    requestBody: {
                                        AFE_ID: AFE_ID,
                                        AFE_DESCRIPTION: AFE_DESCRIPTION
                                    }
                                };
                                let olddatapayoutType = that.payoutType;
                                let olddatabdate = that.bdate;
                                let olddatacomments = that.comments;
                    
                                let postauditlogs = [
                                    {
                                        "CREATED_BY": that.globalModel.userinfoo,
                                        "REQUEST_MODE": "UPDATE",
                                        "DESCRIPTION": `Payout Type for Payout ID ${payoutID} has been updated`,
                                        "OLD_VALUE": olddatapayoutType,
                                        "NEW_VALUE": PAYOUT_TYPE
                                    },
                                    {
                                        "CREATED_BY": that.globalModel.userinfoo,
                                        "REQUEST_MODE": "UPDATE",
                                        "DESCRIPTION": `Comment for Payout ID ${payoutID} has been updated`,
                                        "OLD_VALUE": olddatacomments,
                                        "NEW_VALUE": that.byId("idCommentsview").getValue()
                                    },
                                    {
                                        "CREATED_BY": that.globalModel.userinfoo,
                                        "REQUEST_MODE": "UPDATE",
                                        "DESCRIPTION": `Begin Date for Payout ID ${payoutID} has been updated`,
                                        "OLD_VALUE": olddatabdate,
                                        "NEW_VALUE": BEGIN_DATE
                                    }
                                ];
                                postauditlogs = postauditlogs.filter(log => log.OLD_VALUE !== log.NEW_VALUE);
                    
                                // Perform AJAX call to update payout details
                            $.ajax({
                                url: that.URL + "/postupdate?PAYOUT_ID=" + payoutID,
                                type: 'PUT',
                                headers: {
                                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                },
                                contentType: 'application/json; charset=utf-8',
                                dataType: 'json',
                                data: JSON.stringify(formData),
                                success: function (response) {
                                    that.onPayoutadd();
                                    $.ajax({
                                        url: that.URL + "/costadd",
                                        type: 'POST',
                                        headers: {
                                            auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                        },
                                        contentType: 'application/json; charset=utf-8',
                                        dataType: 'json',
                                        data: JSON.stringify(selectedCostCenter),
                                        success: function (response) {
                                            that.onLoadCostCenterPayoutViewSummary_BTP();
                                            MessageToast.show(sTextPayoutUpdated);
                                            if (that.AFEID != AFE_ID || that.AFEdesc != AFE_DESCRIPTION) {
                                                // Perform AJAX call to update payout details
                                                $.ajax({
                                                    url: that.URL + "/postafeupdate?PAYOUT_ID=" + payoutID,
                                                    type: 'PUT',
                                                    headers: {
                                                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                                    },
                                                    contentType: 'application/json; charset=utf-8',
                                                    dataType: 'json',
                                                    data: JSON.stringify(apiformdata),
                                                    success: function (response) {
                                                        console.log("response", response);
                                                    },
                                                    error: function (e) {
                                                        console.log("error", e);
                                                    }
                                                });
                                            }
                                        },
                                        error: function (e) {
                                            console.log("e", e);
                                            console.log("e.res", e.responseText);
                                        }
                                    });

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
                                            console.log("response", response);
                                            // MessageToast.show(sTextPayoutUpdated);
                                        },
                                        error: function (e) {
                                            console.log("e", e);
                                            console.log("e.res", e.responseText);
                                        }
                                    });
                                },
                                error: function (e) {
                                }
                            });
                    
                                that.byId("payout_edit").destroy();
                                that.pErrorLogPopover = undefined;
                            }
                        }
                    );
                    
                }} else {
                MessageBox.warning(sTextMandatoryfieldsnotempty);
            }

        },

        /**
         * Handles the press event for editing a payout.
         *
         * @function
         * @private
         */
        // onPressPayoutEdit: function () {
        //             var that = this;
        //             var sTextSelect = that.oResourceBundle.getText("Pleaseselectthelineitem");
        //             var sTextEditingpayoutsnotallowed = this.oResourceBundle.getText("Editingpayoutsnotallowed");
        //             var payoutID = that.globalModel.PayoutProvison;
        //             if (payoutID !== " ") {
        //                 // Check if editing payouts is allowed
        //                  if (that.globalModel.assignownerlen === 0 && that.globalModel.provisionlen === 0 && that.globalModel.monthlylen === 0) {
        //                   //  if (that.globalModel.monthlylen === 0) {
        //                     // Load the edit fragment
        //                     var oView = that.getView();
        //                     if (!that.pErrorLogPopover) {
        //                         that.pErrorLogPopover = Fragment.load({
        //                             id: oView.getId(),
        //                             name: "payoutdev.view.payout_edit",
        //                             controller: that
        //                         }).then(function (oDialog) {
        //                             oView.addDependent(oDialog);
        //                             return oDialog;
        //                         });
        //                     }
        //                     // Open the edit dialog
        //                     that.pErrorLogPopover.then(function (oDialog) {
        //                         oDialog.open();
        //                     });
        //                     let revventure = this.globalModel.payoutviewsummary.JointVentureRev;
        //                     let ccode = this.globalModel.payoutviewsummary.companyCode

        //                     jQuery.ajax({
        //                         type: "GET",
        //                         headers: {
        //                             auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //                         },
        //                         contentType: "application/json",
        //                         url: that.URL + "/praventure_cc_2022/" + ccode,
        //                         dataType: "json",
        //                         async: false,
        //                         success: function (data) {
        //                             // Set the retrieved data to the model and reset value states
        //                             var oModelPayoutVenture = new JSONModel(data);
        //                             oModelPayoutVenture.setSizeLimit(500);
        //                             that.getView().setModel(oModelPayoutVenture, "oModelPayoutVenture");
        //                             data.data.map(element=> {
        //                                 element.JointVentureRev = element.JointVenture;
        //                             })
        //                         },
        //                         error: function (e) {
        //                             // Handle error if needed
        //                         },
        //                     });

        //                     // let expventure=that.globalModel.payoutviewsummary.JointVenture;
        //                     // that.byId("addPayoutCompanySelect").setSelectedKey(expventure)

        //                     // Show BusyIndicator during the asynchronous operation
        //     BusyIndicator.show(0);

        //     // Simulate an asynchronous operation with a timeout
        //     setTimeout(function () {
        //         // Hide BusyIndicator after the timeout
        //         BusyIndicator.hide();
        //                     // Fetch cost center details for the selected expense venture
        //                     var expenseventure = that.globalModel.VentureProvison;
        //                     var revenueventure = that.globalModel.payoutviewsummary.revenueventure;

        //                         //that.byId("revenuetab").setEnabled(false)
        //                         $.ajax({
        //                             url: that.URL + "/pracostcenter_cc_2022/" + expenseventure,
        //                             type: 'GET',
        //                             headers: {
        //                                 auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //                             },
        //                             dataType: "json",
        //                             success: function (data) {
        //                                 // Fetch cost details for the selected payout
        //                                 $.ajax({
        //                                     url: that.URL + "/costdisplay?PAYOUT_ID=%27" + payoutID + "%27",
        //                                     type: 'GET',
        //                                     headers: {
        //                                         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //                                     },
        //                                     dataType: "json",
        //                                     success: async function (data2) {
        //                                     // Perform necessary processing
        //                                         let LoadOwners = await that.onLoop(data, data2)
        //                                         var oModelCost = new JSONModel(LoadOwners);
        //                                         oModelCost.setSizeLimit(500);
        //                                         that.getView().setModel(oModelCost, "oModelCost");
        //                                         that.getView().getModel("oModelCost").refresh();
        //                                     },
        //                                     error: function (e) {
        //                                     }
        //                                 });
        //                             },
        //                             error: function (e) {
        //                             }
        //                         });

        //                     // Fetch cost center details for the selected revenue venture

        //                     $.ajax({
        //                         url: that.URL + "/pracostcenter_cc_2022/" + revenueventure,
        //                         type: 'GET',
        //                         headers: {
        //                             auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //                         },
        //                         dataType: "json",
        //                         success: function (data3) {
        //                             // Fetch cost details for the selected payout
        //                             $.ajax({
        //                                 url: that.URL + "/costdisplay?PAYOUT_ID=%27" + payoutID + "%27",
        //                                 type: 'GET',
        //                                 headers: {
        //                                     auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
        //                                 },
        //                                 dataType: "json",

        //                                 success: async function (data4) {
        //                                 // Perform necessary processing
        //                                     let LoadOwnersrev = await that.onLooprev(data3, data4)
        //                                     var oModelCostRevenue = new JSONModel(LoadOwnersrev);
        //                                     oModelCostRevenue.setSizeLimit(500);
        //                                     that.getView().setModel(oModelCostRevenue, "oModelCostRevenue");
        //                                     that.getView().getModel("oModelCostRevenue").refresh();
        //                                 },
        //                                 error: function (e) {
        //                                 }
        //                             });
        //                         },
        //                         error: function (e) {
        //                         }
        //                     });
        //                 });
        //                 } else {
        //                     MessageBox.warning("Editing payouts is not allowed since the Monthly Processing exists.");
        //                 }

        //             } else {
        //                 MessageBox.warning(sTextSelect);
        //             } 
        //         },

        onPressPayoutEdit: function () {
            var that = this;
            var sTextSelect = that.oResourceBundle.getText("Pleaseselectthelineitem");
            var sTextEditingpayoutsnotallowed = this.oResourceBundle.getText("Editingpayoutsnotallowed");
            var payoutID = that.globalModel.PayoutProvison;
            that.onLoadData();
            if (payoutID !== " ") {
                // Check if editing payouts is allowed
                if (that.globalModel.monthlylen === 0) {
                    // Load the edit fragment
                    var oView = that.getView();
                    if (!that.pErrorLogPopover) {
                        that.pErrorLogPopover = Fragment.load({
                            id: oView.getId(),
                            name: "payoutdev.view.payout_edit",
                            controller: that
                        }).then(function (oDialog) {
                            oView.addDependent(oDialog);
                            return oDialog;
                        });
                    }
                    // Open the edit dialog
                    that.pErrorLogPopover.then(function (oDialog) {
                        oDialog.open();
                    });
                    // let revventure = this.globalModel.payoutviewsummary.JointVentureRev;
                    // let ccode = this.globalModel.payoutviewsummary.companyCode

                    // jQuery.ajax({
                    //     type: "GET",
                    //     headers: {
                    //         auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    //     },
                    //     contentType: "application/json",
                    //     url: that.URL + "/praventure_cc_2022/" + ccode,
                    //     dataType: "json",
                    //     async: false,
                    //     success: function (data) {
                    //         // Set the retrieved data to the model and reset value states
                    //         var oModelPayoutVenture = new JSONModel(data);
                    //         oModelPayoutVenture.setSizeLimit(500);
                    //         that.getView().setModel(oModelPayoutVenture, "oModelPayoutVenture");
                    //         data.data.map(element=> {
                    //             element.JointVentureRev = element.JointVenture;
                    //         })
                    //     },
                    //     error: function (e) {
                    //         // Handle error if needed
                    //     },
                    // });

                    // let expventure=that.globalModel.payoutviewsummary.JointVenture;
                    // that.byId("addPayoutCompanySelect").setSelectedKey(expventure)

                    // Show BusyIndicator during the asynchronous operation
                    BusyIndicator.show(0);

                    // Simulate an asynchronous operation with a timeout
                    setTimeout(function () {
                        // Hide BusyIndicator after the timeout
                        BusyIndicator.hide();
                        // Fetch cost center details for the selected expense venture
                        var expenseventure = that.globalModel.VentureProvison;
                        var revenueventure = that.globalModel.payoutviewsummary.revenueventure;

                        //that.byId("revenuetab").setEnabled(false)
                        $.ajax({
                            url: that.URL + "/pracostcenter_cc_2022/" + expenseventure,
                            type: 'GET',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            dataType: "json",
                            success: function (data) {
                                // Fetch cost details for the selected payout
                                $.ajax({
                                    url: that.URL + "/costdisplay?PAYOUT_ID=%27" + payoutID + "%27",
                                    type: 'GET',
                                    headers: {
                                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                    },
                                    dataType: "json",
                                    success: async function (data2) {
                                        // Perform necessary processing
                                        let LoadOwners = await that.onLoop(data, data2)
                                        var oModelCost = new JSONModel(LoadOwners);
                                        oModelCost.setSizeLimit(500);
                                        that.getView().setModel(oModelCost, "oModelCost");
                                        that.getView().getModel("oModelCost").refresh();
                                    },
                                    error: function (e) {
                                    }
                                });
                            },
                            error: function (e) {
                            }
                        });

                        // Fetch cost center details for the selected revenue venture

                        $.ajax({
                            url: that.URL + "/pracostcenter_cc_2022/" + revenueventure,
                            type: 'GET',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            dataType: "json",
                            success: function (data3) {
                                // Fetch cost details for the selected payout
                                $.ajax({
                                    url: that.URL + "/costdisplay?PAYOUT_ID=%27" + payoutID + "%27",
                                    type: 'GET',
                                    headers: {
                                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                    },
                                    dataType: "json",

                                    success: async function (data4) {
                                        // Perform necessary processing
                                        let LoadOwnersrev = await that.onLooprev(data3, data4)
                                        var oModelCostRevenue = new JSONModel(LoadOwnersrev);
                                        oModelCostRevenue.setSizeLimit(500);
                                        that.getView().setModel(oModelCostRevenue, "oModelCostRevenue");
                                        that.getView().getModel("oModelCostRevenue").refresh();
                                    },
                                    error: function (e) {
                                    }
                                });
                            },
                            error: function (e) {
                            }
                        });
                    });
                } else {
                    MessageBox.warning("Editing payouts is not allowed since the monthly process exists");
                }

            } else {
                MessageBox.warning(sTextSelect);
            }
        },

        /**
         * Asynchronous function to perform a loop operation between two sets of data.
         *
         * @function
         * @param {Object} data - First set of data
         * @param {Object} data2 - Second set of data
         * @returns {Promise<Array>} - A promise that resolves to an array resulting from the loop operation
         * @private
         */
        onLoop: async function (data, data2) {
            let result1 = data.data.filter(function (iterateOdata) {
                iterateOdata.checked = false;
                return data2.data.map(function (iterateBtp) {
                    if ((iterateOdata && iterateOdata.CostCenter) === (iterateBtp && iterateBtp.EXPENSE_COST_CENTER)) {
                        iterateOdata.checked = true;
                        iterateOdata.COST_CENTER_DESCRIPTION = iterateBtp.EXPENSE_COST_CENTER_DESCRIPTION;
                    };
                });
            });
            return result1;
        },

        /**
 * Asynchronous function to perform a loop operation between two sets of data.
 *
 * @function
 * @param {Object} data3 - First set of data
 * @param {Object} data4 - Second set of data
 * @returns {Promise<Array>} - A promise that resolves to an array resulting from the loop operation
 * @private
 */
        onLooprev: async function (data3, data4) {
            let result1 = data3.data.filter(function (iterateOdata) {
                iterateOdata.checked = false;
                return data4.data.map(function (iterateBtp) {
                    if ((iterateOdata && iterateOdata.CostCenter) === (iterateBtp && iterateBtp.REVENUE_COST_CENTER)) {
                        iterateOdata.checked = true;
                        iterateOdata.REVENUE_COST_CENTER_DESCRIPTION = iterateBtp.REVENUE_COST_CENTER_DESCRIPTION;
                    };
                });
            });
            return result1;
        },

        /**
         * Closes the Payout Edit dialog.
         *
         * @function
         * @private
         */
        onCloseEdit: function () {
            this.byId("payout_edit").destroy();
            this.pErrorLogPopover = undefined;
        },

        /**
         * Handles the button press event for deleting a Payout.
         *
         * @function
         * @private
         */
        onPressPayoutDelete: function () {
            var that = this;
            var sTextSelect = that.oResourceBundle.getText("Pleaseselectthelineitem");
            var sTextPayoutDelete = this.oResourceBundle.getText("PayoutDelete");
            var sTextPayoutDeleted = this.oResourceBundle.getText("PayoutDeleted");
            var sTextDeletingpayoutsnotallowed = this.oResourceBundle.getText("Deletingpayoutsnotallowed");
            var sTextShowing = this.oResourceBundle.getText("Showing");
            var payoutID = that.globalModel.PayoutProvison;
            if (payoutID !== " ") {
                if (that.globalModel.monthlylen === 0) {
                    let postdeleteauditlogs = [{
                        "CREATED_BY": that.globalModel.userinfoo,
                        "REQUEST_MODE": "DELETE",
                        "DESCRIPTION": `Payout ID ${payoutID} has been deleted successfully`,
                        "OLD_VALUE": "N/A",
                        "NEW_VALUE": "N/A"
                    }
                    ]
                    sap.m.MessageBox.show(sTextPayoutDelete,
                        sap.m.MessageBox.Icon.QUESTION,
                        "Confirmation",
                        [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                        function (oAction) {
                            if (oAction === sap.m.MessageBox.Action.YES) {
                                $.ajax({
                                    url: that.URL + `/postdelete?PAYOUT_ID=${payoutID}&CREATED_BY=${that.globalModel.userinfoo}`,
                                    type: 'DELETE',
                                    headers: {
                                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                    },
                                    contentType: 'application/json; charset=utf-8',
                                    dataType: 'json',
                                    success: function (response) {
                                        $.ajax({
                                            url: that.URL + "/postAuditLogs",
                                            type: 'POST',
                                            headers: {
                                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                                            },
                                            contentType: 'application/json; charset=utf-8',
                                            dataType: 'json',
                                            data: JSON.stringify(postdeleteauditlogs),
                                            success: function (response) {
                                                // console.log("response", response);
                                            },
                                            error: function (e) {
                                                // console.log("e", e);
                                                console.log("e.res", e.responseText);
                                            }
                                        });
                                        that.onPayoutadd();
                                        MessageToast.show(sTextPayoutDeleted);
                                        that.getView().getModel("oModel").refresh();
                                    },
                                    error: function (e) {
                                    }
                                });
                            }
                        }
                    );
                } else {
                    MessageBox.warning("Deleting payouts is not allowed since the monthly process exists");
                }
            } else {
                MessageBox.warning(sTextSelect);
            }

            var count = that.byId("idTablePayout").getBinding("rows").getLength();
            // var count = that.byId("idTablePayout").getItems().length;
            var id = that.byId("idset").setText(sTextShowing + count + "/" + that.globalModel.PayoutTableDataCount);
        },

        onNextPage: function () {
            this.CurrentPage += this.PageSize;
            this.fetchData();
            this.getView().byId("idBtnBackFetch").setEnabled(true);
            this.byId("lastpage").setEnabled(true);
            this.byId("firstpage").setEnabled(true);
        },

        onBackPage: function () {
            if (this.CurrentPage >= this.PageSize) {
                this.CurrentPage -= this.PageSize;
                this.fetchData();
                
            
            }
            if (this.CurrentPage < this.PageSize) {
                this.getView().byId("idBtnBackFetch").setEnabled(false);
                this.byId("lastpage").setEnabled(true);
            this.byId("firstpage").setEnabled(false);
            }
        },


        fetchData: function () {
            var that = this;
            var sTextShowing = that.oResourceBundle.getText("Showing");
            BusyIndicator.show(0);
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30",
                },
                contentType: "application/json",
                url:
                    that.URL + `/postdisplay_re/${that.CurrentPage}`,
                dataType: "json",
                async: true,
                success: function (data) {
                    BusyIndicator.hide();
                    if (data.data.length < 100) {
                        that.getView().byId("idBtnNextFetch").setEnabled(false);
                        that.byId("lastpage").setEnabled(false);
                    } else {
                        that.getView().byId("idBtnNextFetch").setEnabled(true);
                        that.byId("lastpage").setEnabled(true);
                    }
                    data.data.forEach(element => {
                        if (element.BEGIN_DATE) {
                            var date = element.BEGIN_DATE.toString();
                            var dataArray = date.split('-');
                            var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                            element.BEGIN_DATE_FORMAT = format.toString();
                        } else {
                            element.BEGIN_DATE_FORMAT = '';
                        }

                        if (element.END_DATE) {
                            var date = element.END_DATE.toString();
                            var dataArray = date.split('-');
                            var format = dataArray[1] + '/' + dataArray[2] + '/' + dataArray[0];
                            element.END_DATE_FORMAT = format.toString();
                        } else {
                            element.END_DATE_FORMAT = '';
                        }
                        if (element.CREATED_DATE) {
                            // var date = element.CREATED_DATE.toString();
                            // var dataArray = date.split('');
                            // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                            const responseDate = new Date(element.CREATED_DATE.toString());
                            element.CREATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                        } else {
                            element.CREATED_DATE_FORMAT = '';
                        }
                        if (element.UPDATED_DATE) {
                            // var date = element.UPDATED_DATE.toString();
                            const responseDate = new Date(element.UPDATED_DATE.toString());
                            // var dataArray = date.split('');
                            // var format = dataArray[5] + '' + dataArray[6] + '' + dataArray[4] + '' + dataArray[8] + '' + dataArray[9] + '' + dataArray[7] + '' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '' + dataArray[10] + '' + dataArray[11] + '' + dataArray[12] + '' + dataArray[13] + '' + dataArray[14] + '' + dataArray[15] + '' + dataArray[16] + '' + dataArray[17] + '' + dataArray[18];
                            element.UPDATED_DATE_FORMAT = `${("0" + (responseDate.getMonth() + 1)).slice(-2)}/${("0" + responseDate.getDate()).slice(-2)
                                }/${responseDate.getFullYear()} ${("0" + responseDate.getHours()).slice(-2)}:${("0" + responseDate.getMinutes()).slice(-2)
                                }:${("0" + responseDate.getSeconds()).slice(-2)}`;
                        } else {
                            element.UPDATED_DATE_FORMAT = '';
                        }
                    });
                    var oModelPayout = new JSONModel(data);
                    oModelPayout.setSizeLimit(500);
                    that.getView().setModel(oModelPayout, "oModelPayout");
                    // var startRecord = that.CurrentPage + 100;
                    var startRecord = that.CurrentPage + 1;
					var endRecord = that.CurrentPage + data.data.length;
                    var id = that.byId("idset").setText(sTextShowing + startRecord + " to " + endRecord + "/" + that.globalModel.PayoutTableDataCount);
                    // Update the showing count in the UI
                    // var count = that.byId("idTablePayout").getBinding("items").getLength();
                    // var id = that.byId("idset").setText(sTextShowing + startRecord + "/" + that.globalModel.PayoutTableDataCount);
                    // var startRecord = that.CurrentPage + 1;
                    // var endRecord = that.CurrentPage + data.data.length;
                    // that
                    //   .getView()
                    //   .getModel("oView")
                    //   .setProperty(
                    //     "/currentRange",
                    //     "Showing " + startRecord + " to " + endRecord
                    //   );
                    var oTable = that.getView().byId("idTablePayout");
                        oTable.clearSelection();
                },
                error: function (e) {
                    BusyIndicator.hide();
                    console.log("error: " + e);
                },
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

        onSelectBalace: function (oEvent) {
            var oTable = oEvent.getSource();
            var iSelectedIndex = oTable.getSelectedIndex();
            if (iSelectedIndex < 0) {
                return;
            }

            this.balance = oTable.getContextByIndex(iSelectedIndex).getObject().BALANCE_ADJUSTMENT_ID;

            let balancedata = {
                balanceid: oTable.getContextByIndex(iSelectedIndex).getObject().BALANCE_ADJUSTMENT_ID,
                adjamount: oTable.getContextByIndex(iSelectedIndex).getObject().ADJUSTMENT_AMOUNT,
                adjdate: oTable.getContextByIndex(iSelectedIndex).getObject().ADJUSTMENT_DATE,
                adjdateformat: oTable.getContextByIndex(iSelectedIndex).getObject().ADJUSTMENT_DATE_FORMAT,
                adjreasoncode: oTable.getContextByIndex(iSelectedIndex).getObject().ADJUSTMENT_REASON_CODE,
                description: oTable.getContextByIndex(iSelectedIndex).getObject().DESCRIPTION,
                provisiongroup: oTable.getContextByIndex(iSelectedIndex).getObject().PROVISION_GROUP
            }
            this.balancedata = JSON.parse(JSON.stringify(balancedata));;

            var oModelbalancedata = new JSONModel(balancedata);
            this.getView().setModel(oModelbalancedata, "oModelbalancedata");
        },

        onDeleteLineItemBalAdj: function () {
            var that = this;
            var sTextPayoutDelete = that.oResourceBundle.getText("PayoutDelete");
            var sTextPayoutDeleted = that.oResourceBundle.getText("PayoutDeleted");
            let payout = that.globalModel.PayoutProvison
            let oPayLoad = {
                sMode: "DELETE",
                sDescription: `Balance Adjustment ID ${that.balance} details have been deleted for Payout ID ${payout}`,
                sOldValue: that.balance,
                sNewValue: "N/A",
            };

            that.onPostAuditLogs(oPayLoad)

            sap.m.MessageBox.show(sTextPayoutDelete,
                sap.m.MessageBox.Icon.QUESTION,
                "Confirmation",
                [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                function (oAction) {
                    if (oAction === sap.m.MessageBox.Action.YES) {
                        $.ajax({
                            url: that.URL + `/deleteBalanceAdjustmentNew/Gokul?BALANCE_ADJUSTMENT_ID=${that.balance}`,
                            type: 'DELETE',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: 'application/json; charset=utf-8',
                            dataType: 'json',
                            success: function (response) {
                                that.onLoadpayoutBaladj();
                                MessageToast.show(sTextPayoutDeleted);
                            },
                            error: function (e) {
                            }
                        });
                    }
                });
        },

        onPressTemplate: function () {
            var sPath = sap.ui.require.toUrl("payoutdev/bulkupload_file/Payout_Add_Upload_Template.xlsx");
            window.open(sPath);
            // // var sPath = jQuery.sap.getModulePath("payoutdev", "/bulkupload_file/Payout Add Upload Template.xlsx");
            // // Path to your Excel file within your project
            // var sPath = sap.ui.require.toUrl("payoutdev/bulkupload_file/Payout Add Upload Template.xlsx");

            // // Create a hidden link element
            // var oLink = document.createElement("a");
            // oLink.href = sPath;
            // oLink.download = "Payout Add Upload Template.xlsx"; // Name of the file to be downloaded
            // oLink.style.display = "none";

            // // Append the link to the body
            // document.body.appendChild(oLink);

            // // Trigger the download by simulating a click
            // oLink.click();

            // // Remove the link from the DOM
            // document.body.removeChild(oLink);
        },

        onPressBalanceTemplate: function () {
            var sPath = sap.ui.require.toUrl("payoutdev/bulkupload_file/Payout_Balance_Adjustment_Upload_Template.xlsx");
            window.open(sPath);
        },

        onUploadFileBalance: function (e) {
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
                            case 'Payout Header':
                                that.processOperatedPayoutData(sheetData);
                                break;
                            case 'Balance Adjustment':
                                that.processBalanceAdjustmentData(sheetData);
                                break;
                            case 'Provision Group':
                                that.processProvisionGroupData(sheetData);
                                break;
                            default:
                                // Handle other sheets if needed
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

        processOperatedPayoutData: function (data) {
            var localModel = this.getView().getModel("localModel");
            localModel.setProperty("/OperatedPayoutData", data);
            // console.log("OperatedPayoutData", data);
            localModel.setSizeLimit(data.length); // Adjust size limit if needed
            localModel.refresh(true); // Refresh the model to reflect changes

            // MessageBox.show("Operated Payout data imported successfully.");
        },

        processBalanceAdjustmentData: function (data) {
            var oModel = this.getView().getModel("oModel");
            if (!oModel) {
                oModel = new JSONModel();
                this.getView().setModel(oModel, "oModel");
            }
            data = data.filter(item => !item.hasOwnProperty('__EMPTY_2'));
            // Set the Balance Adjustment data to the model
            oModel.setProperty("/BalanceAdjustmentData", data);
            //  console.log("BalanceAdjustmentData", data);
            oModel.setSizeLimit(50000);
            oModel.refresh(true); // Refresh the model to reflect changes

            // Optionally, show a message or perform additional logic
            // MessageBox.show("Balance Adjustment data imported successfully.");
        },

        processProvisionGroupData: function (data) {
            var localModel = this.getView().getModel("localModel");
            if (!localModel) {
                localModel = new JSONModel();
                this.getView().setModel(localModel, "localModel");
            }

            // Set the Balance Adjustment data to the model
            localModel.setProperty("/ProvisionGroupData", data);
            // console.log("ProvisionGroupData", data);
            localModel.setSizeLimit(50000);
            localModel.refresh(true); // Refresh the model to reflect changes
        },
        onBulkUpload: function () {
            // Get the table and its model
            var oTable = this.byId("idProductsTable1");
            var oModel = oTable.getModel("localModel");
            var aItems = oModel.getProperty("/OperatedPayoutData");
            var oPayload = this._preparePayload(aItems);

            // Make the API call with the prepared payload

        },

        addBalAdjBulkUpload: function () {
            let oldvalue = this.byId("getoldvalue").getText();
            var localModelData = this.getView().getModel("oModel").getProperty("/BalanceAdjustmentData");
            var finalPayload = [];

            if (!localModelData || localModelData.length === 0) {
                MessageBox.error("No data is uploaded");
            } else {
                var convertExcelDateToJSDate = function (serial) {
                    var utc_days = Math.floor(serial - 25569);
                    var date_info = new Date(utc_days * 86400 * 1000);

                    // Add time zone offset to adjust to the correct date
                    date_info = new Date(date_info.getTime() + date_info.getTimezoneOffset() * 60 * 1000);

                    // Format the date as "yyyy-mm-dd"
                    var month = (date_info.getMonth() + 1).toString().padStart(2, '0');
                    var day = date_info.getDate().toString().padStart(2, '0');
                    var year = date_info.getFullYear();

                    return year + "-" + month + "-" + day;
                };

                localModelData.forEach(function (item) {
                    var oPayload = {
                        PAYOUT_ID: this.byId("idtxtpay2").getText(),
                        PROVISION_GROUP: item["Provision Group"] || "",
                        ADJUSTMENT_REASON_CODE: item["Adjustment Reason Code"] || "",
                        ADJUSTMENT_DATE: convertExcelDateToJSDate(item["Adjustment Date Format"]),
                        ADJUSTMENT_AMOUNT: item["Adjustment Amount"] || "",
                        DESCRIPTION: item.Description || ""
                        // CREATED_BY: this.globalModel.userinfoo
                    };
                    finalPayload.push(oPayload);
                }.bind(this));
                var payloadString = JSON.stringify(finalPayload);
                // Calculate the total adjustment amount
                const totalAdjustmentAmount = finalPayload.reduce((total, item) => {
                    return total + item.ADJUSTMENT_AMOUNT;
                }, 0);

                // console.log("Total Adjustment Amount:", totalAdjustmentAmount);
                // Convert strings to numbers using the unary plus operator
                let amountNumber = +totalAdjustmentAmount;
                let oldValueNumber = +oldvalue;

                // Add the numeric values
                let total = amountNumber + oldValueNumber;

                let oPayLoad = {
                    sMode: "NEW",
                    sDescription: `The Balance Adjustment amount of ${totalAdjustmentAmount} has been uploaded for Payout ID ${this.globalModel.PayoutProvison}`,
                    sOldValue: oldvalue,
                    sNewValue: total,
                };
                //    console.log("oPayLoad", oPayLoad);
                BusyIndicator.show();
                var that = this;
                $.ajax({
                    url: that.URL + `/postBalanceAdjustmentNew?CREATED_BY=${that.globalModel.userinfoo}`,
                    type: 'POST',
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    data: payloadString,
                    contentType: 'application/json; charset=utf-8',
                    success: function (response) {
                        BusyIndicator.hide();
                        that.onLoadpayoutBaladj();
                        MessageBox.success("Created successfully");
                        that.getView().getModel("oModel").setProperty("/BalanceAdjustmentData", []);
                        that.onPostAuditLogs(oPayLoad)
                    },
                    error: function (e) {
                        BusyIndicator.hide();
                        console.error("error: ", e);
                        MessageBox.error(e.responseText);

                    }
                });
            }
        },


        _preparePayload: function (aItems) {
            let that = this;
            console.log("Original items:", aItems);

            var oCombinedItems = {};
            var sPayoutID = this.byId("labelPayoutID").getText();
            var Payout_ID = sPayoutID ? parseInt(sPayoutID) : 493; // Initialize Payout_ID to 493 if not provided
            var prevItemKey = null; // Track the key of the previous item

            // Helper function to convert Excel serial date to "yyyy-mm-dd"
            var convertExcelDateToJSDate = function (serial) {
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
            };

            // Loop through each item and prepare combined items
            for (var i = 0; i < aItems.length; i++) {
                var item = aItems[i];
                var sKey = (item["Company Code"] || "") + "-" + item.Status + "-" + item["Payout Type"] + "-" + item["Begin Date"] + Payout_ID;

                console.log("Processing item with key:", sKey);

                if (!oCombinedItems[sKey]) {
                    oCombinedItems[sKey] = {
                        "Payout_ID": Payout_ID.toString().padStart(7, '0'), // Auto-increment Payout_ID
                        "Company Code": item["Company Code"] || "",
                        "Expense Venture": item["Expense Venture"] || 0,
                        "Revenue Venture": item["Revenue Venture"] || 0,
                        "Expense Cost Center": [],
                        "Expense Cost Center Description": [],
                        "Revenue Cost Center": [],
                        "Revenue Cost Center Description": [],
                        "Begin Date": convertExcelDateToJSDate(item["Begin Date"]), // Convert Excel date to yyyy-mm-dd
                        "Status": item.Status || "",
                        "Payout Type": item["Payout Type"] || "",
                        "AFE ID": item["AFE ID"],
                        "AFE Description": item["AFE Description"],
                        "Comments": item.Comments || ""
                    };
                }

                if (item["Expense Cost Center"]) {
                    var aExpenseCostCenters = String(item["Expense Cost Center"]).split(",");
                    var aExpenseCostCenterDesc = String(item["Expense Cost Center Description"] || "").split(",");
                    aExpenseCostCenters.forEach(function (value, index) {
                        oCombinedItems[sKey]["Expense Cost Center"].push(value);
                        oCombinedItems[sKey]["Expense Cost Center Description"].push(aExpenseCostCenterDesc[index] || "");
                    });
                }
                if (item["Revenue Cost Center"]) {
                    var aRevenueCostCenters = String(item["Revenue Cost Center"]).split(",");
                    var aRevenueCostCenterDesc = String(item["Revenue Cost Center Description"] || "").split(",");
                    aRevenueCostCenters.forEach(function (value, index) {
                        oCombinedItems[sKey]["Revenue Cost Center"].push(value);
                        oCombinedItems[sKey]["Revenue Cost Center Description"].push(aRevenueCostCenterDesc[index] || "");
                    });
                }

                // Handle cases where Company Code is empty or null
                if (!item["Company Code"] && prevItemKey) {
                    oCombinedItems[prevItemKey]["Expense Cost Center"] = oCombinedItems[prevItemKey]["Expense Cost Center"].concat(oCombinedItems[sKey]["Expense Cost Center"]);
                    oCombinedItems[prevItemKey]["Expense Cost Center Description"] = oCombinedItems[prevItemKey]["Expense Cost Center Description"].concat(oCombinedItems[sKey]["Expense Cost Center Description"]);
                    oCombinedItems[prevItemKey]["Revenue Cost Center"] = oCombinedItems[prevItemKey]["Revenue Cost Center"].concat(oCombinedItems[sKey]["Revenue Cost Center"]);
                    oCombinedItems[prevItemKey]["Revenue Cost Center Description"] = oCombinedItems[prevItemKey]["Revenue Cost Center Description"].concat(oCombinedItems[sKey]["Revenue Cost Center Description"]);

                    delete oCombinedItems[sKey]; // Remove the current item with empty Company Code
                } else {
                    prevItemKey = sKey; // Update the previous item key
                }
                Payout_ID++;
            }

            // Convert combined items to payload format
            var aPayload = Object.values(oCombinedItems).map(function (item) {
                return {
                    "PAYOUT_ID": item["Payout_ID"],
                    "COMPANY_CODE": item["Company Code"],
                    "COMPANY_CODE_DESCRIPTION": "",
                    "EXPENSE_VENTURE": item["Expense Venture"],
                    "REVENUE_VENTURE": item["Revenue Venture"],
                    "EXPENSE_VENTURE_DESCRIPTION": "",
                    "REVENUE_VENTURE_DESCRIPTION": "",
                    "COST_CENTER": item["Expense Cost Center"].map(function (expCC, index) {
                        return {
                            "PAYOUT_ID": item["Payout_ID"],
                            "EXPENSE_COST_CENTER": expCC,
                            "EXPENSE_COST_CENTER_NAME": "",
                            "EXPENSE_COST_CENTER_DESCRIPTION": item["Expense Cost Center Description"][index] || "",
                            "REVENUE_COST_CENTER": item["Revenue Cost Center"][index] || "",
                            "REVENUE_COST_CENTER_NAME": "",
                            "REVENUE_COST_CENTER_DESCRIPTION": item["Revenue Cost Center Description"][index] || "",
                            "CREATED_BY": that.globalModel.userinfoo
                        };
                    }),
                    "STATUS": item.Status,
                    "TYPE": item["Payout Type"],
                    "START_DATE": item["Begin Date"],
                    "END_DATE": "9999-12-31",
                    "COMMENTS": item.Comments,
                    "AFE_ID": item["AFE ID"],
                    "AFE_DESCRIPTION": item["AFE Description"],
                    "CREATED_BY": that.globalModel.userinfoo
                };
            });

            console.log("Prepared payload:", aPayload);
            this._postBulkUpload(aPayload);
        },

        _postBulkUpload: function (aPayload) {
            var that = this;

            BusyIndicator.show(0);
            $.ajax({
                url: that.URL + "/postaddupload",
                type: 'POST',
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                data: JSON.stringify(aPayload),
                contentType: 'application/json; charset=utf-8',
                success: function (response) {
                    BusyIndicator.hide();

                    var createdPayoutIDs = aPayload.map(function (item) {
                        return item.PAYOUT_ID;
                    });

                    var successMessage = createdPayoutIDs.length + " Payout ID(s) Created";
                    MessageBox.success(successMessage, {
                        title: "Success",
                        actions: [MessageBox.Action.OK, "Show Details"],
                        onClose: function (sAction) {
                            if (sAction === "Show Details") {
                                // Show more detailed success information
                                var detailedMessage = createdPayoutIDs.join("\n");
                                MessageBox.information(detailedMessage, {
                                    title: "Created Payout IDs",
                                    actions: [MessageBox.Action.OK]
                                });
                            }
                        }
                    });

                    that.onCloseErrorLogPopover();
                    that.onPayoutadd();


                    let postbulkauditlogs = [{
                        "CREATED_BY": that.globalModel.userinfoo,
                        "REQUEST_MODE": "NEW",
                        "DESCRIPTION": `${createdPayoutIDs.length} Payout IDs have been successfully uploaded`,
                        "OLD_VALUE": "N/A",
                        "NEW_VALUE": "N/A"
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
                        data: JSON.stringify(postbulkauditlogs),
                        success: function (response) {
                            console.log("response", response);
                            // MessageToast.show(sTextPayoutUpdated);
                        },
                        error: function (e) {
                            // console.log("e", e);
                            console.log("e.res", e.responseText);
                        }
                    });


                    var localModel = that.getView().getModel("localModel");
                    localModel.refresh(true);
                    that.byId("operated-payout_import").destroy();
                },
                error: function (error) {
                    BusyIndicator.hide();
                    console.log(error);
                    MessageBox.error(error.responseText);
                }
            });
        },

        onFirstPage: function(){
            this.CurrentPage = 0;
            this.fetchData();
            this.getView().byId("firstpage").setEnabled(false);
            this.byId("idBtnBackFetch").setEnabled(false);
            this.byId("idBtnNextFetch").setEnabled(true);
            this.byId("lastpage").setEnabled(true);
        },
 
        onLastPage: function(){
            let totalCount = this.globalModel.PayoutTableDataCount
            this.CurrentPage = totalCount - totalCount.toString().slice(-1);
            this.fetchData();
            this.byId("idBtnBackFetch").setEnabled(true);
            this.byId("idBtnNextFetch").setEnabled(false);
            this.byId("lastpage").setEnabled(false);
            this.byId("firstpage").setEnabled(true);
        }
 
    });
});