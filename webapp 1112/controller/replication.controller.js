
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    'sap/ui/model/json/JSONModel',
    'sap/ui/core/library',
    "sap/ui/core/BusyIndicator",
    "sap/m/MessageToast",
    'sap/m/MessageBox',

], function (Controller, JSONModel, coreLibrary, BusyIndicator, MessageToast, MessageBox) {
    "use strict";
    var ValueState = coreLibrary.ValueState;

    return Controller.extend("payoutdev.controller.replication", {
        onInit: function () {
            this.progressInterval = null;
            var that = this;
            that.globalModel = that.getOwnerComponent().getModel("globalModel");
            var oModel = new JSONModel(that.globalModel);
            oModel.setSizeLimit(500);
            that.getView().setModel(oModel, "oModel");
            that.URL = that.globalModel.URL
            that.onCompanyCodeGet();
        },

        onExport: function () {
            var oTable = this.getView().byId("idACDOCAtable");
            var oBinding = oTable.getBinding();
            var aData = oBinding.getContexts().map(function (oContext) {
                return oContext.getObject();
            });

            let newData = [];
            aData.forEach(r => {
                let rowDataJson = {
                    Company_Code: r.RBUKRS,
                    Venture: r.VNAME,
                    Cost_Center: r.RCNTR,
                    GL_Account: r.RACCT,
                    Production_Month: r.PRODPER,
                    Accounting_Document_Number: r.BELNR,
                    Billing_Month: r.BILLM,
                    Currency: r.RTCUR,
                    Amount: r.HSL,
                    Reference_Document_Line_Item: r.AWITEM,
                    Reference_Organizational_Units: r.AWORG,
                    Reference_Document_Number: r.AWREF,
                    Document_type: r.BLART,
                    Document_Date_in_Document: r.BLDAT,
                    Posting_Date_in_the_Document: r.BUDAT,
                    Posting_Key: r.BSCHL,
                    Number_of_Line_Item: r.BUZEI,
                    Cutback_Run_ID: r.CBRUNID,
                    Posting_Item_for_Ledger: r.DOCLN,
                    Equity_Group: r.EGRUP,
                    Equity_Type: r.ETYPE,
                    Controlling_Area: r.KOKRS,
                    Profit_Center: r.PRCTR,
                    Business_Area: r.RBUSA,
                    Cost_Object: r.KSTRG,
                    Processing_Operational_Month: r.POM,
                    WBS_Element: r.PS_POSID,
                    WBS_Element: r.PS_PSP_PNR,
                    Recovery_Indicator: r.RECID,
                    Functional_Area: r.RFAREA,
                    Ledger_in_General_Ledger_Accounting: r.RLDNR,
                    General_Ledger_Fiscal_Year: r.RYEAR,
                    Fiscal_Year: r.GJAHR,
                    Record_Type: r.RRCTY
                }
                newData.push(rowDataJson);
            });

            // aData.map((r) => delete r.BLDAT_FORMAT)
            // aData.map((r) => delete r.BUDAT_FORMAT)
            // aData.map((r) => delete r.PRODPER_FORMAT)
            // aData.map((r) => delete r.BILLM_FORMAT)
            // aData.map((r) => delete r.POM_FORMAT)

            var aData = new sap.ui.model.json.JSONModel(newData);
            this.getView().setModel(aData, "myData");

            var myDataModel = this.getView().getModel("myData");
            var myResultsArray = myDataModel.getProperty("/");
            sap.m.MessageBox.show(
                "Do you want to download the data?",
                sap.m.MessageBox.Icon.QUESTION,
                "Confirmation",
                [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                function (oAction) {
                    if (oAction === sap.m.MessageBox.Action.YES) {
                        var workBook = XLSX.utils.book_new();
                        var workSheet = XLSX.utils.json_to_sheet(myResultsArray);
                        XLSX.utils.book_append_sheet(workBook, workSheet, "Financial Replication");
                        var sFilename = "Financial Replication.xlsx";
                        XLSX.writeFile(workBook, sFilename);
                    }
                }
            );
        },

        onCompanyCodeGet: function () {
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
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
                        var oModelGetCompanyCode = new JSONModel(data);
                        oModelGetCompanyCode.setSizeLimit(500);
                        that.getView().setModel(oModelGetCompanyCode, "oModelGetCompanyCode");
                    },
                    error: function (e) {
                        console.log("error: " + e);
                    },
                });
            });
        },

        onGetVentureReplication: function (oEvent) {
            var oValidatedComboBox = oEvent.getSource(),
                sSelectedKey = oValidatedComboBox.getSelectedKey(),
                sValue = oValidatedComboBox.getValue();
            if (!sSelectedKey && sValue) {
                oValidatedComboBox.setValueState(ValueState.Error);
                oValidatedComboBox.setValueStateText("Please enter a valid Venture!!");
            } else {
                oValidatedComboBox.setValueState(ValueState.None);
            }
        },

        onGetVenture: function (oEvent) {
            var oValidatedComboBox = oEvent.getSource(),
                sSelectedKey = oValidatedComboBox.getSelectedKey(),
                sValue = oValidatedComboBox.getValue();
            if (!sSelectedKey && sValue) {
                oValidatedComboBox.setValueState(ValueState.Error);
                oValidatedComboBox.setValueStateText("Please enter a valid Company Code!!");
            } else {
                oValidatedComboBox.setValueState(ValueState.None);
            }

            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                let companycode = that.getView().byId("GetCompanyCode").getSelectedKey();
                that.getView().byId("GetVenture").setSelectedKey();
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
                        var oModelGetVenture = new JSONModel(data);
                        oModelGetVenture.setSizeLimit(500);
                        that.getView().setModel(oModelGetVenture, "oModelGetVenture");
                    },
                    error: function (e) {
                        console.log("error: " + e);
                    },
                });
            });
        },

        onACDOCApress: function () {
            var that = this;
            var progress = 0;
            BusyIndicator.show(0);
            this.progressInterval = setInterval(function() {
                progress += 5; // Adjust the step as needed
                that.byId("progressIndicator").setVisible(true);
                that.getView().byId("progressIndicator").setPercentValue(progress);
                that.getView().byId("progressIndicator").setDisplayValue("Replicate in progress: " + progress + "%");
                if (progress >= 100) {
                    clearInterval(that.progressInterval);
                    that.progressInterval = null;
                    that.byId("progressIndicator").setVisible(false);

            
           // setTimeout(function () {
                
                let companycode = that.getView().byId("GetCompanyCode").getSelectedKey();
                let venture = that.getView().byId("GetVenture").getSelectedKey();
                const date = that.getView().byId("idIssueDate1").getValue();
                if ((!companycode) || (!venture) || (!date)) {
                    MessageBox.warning ("Filterd items should not be empty!!");
                    return false;
                }
                let date1 = date.toString();
                const myArray = date1.split(' - ');
                const start_date = myArray[0].toString()
                var dataArray = start_date.split('/');
                var Start_date_format = dataArray[2] + '' + dataArray[0] + '' + dataArray[1];
                const end_date = myArray[1].toString()
                var dataArray = end_date.split('/');
                var End_date_format = dataArray[2] + '' + dataArray[0] + '' + dataArray[1];

                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + `/praacdocareplication?COMPANY_CODE=${companycode}&VENTURE=${venture}&POST1=${Start_date_format}&POST2=${End_date_format}`,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        BusyIndicator.hide();
                        var oModelRunACDOCA = new JSONModel(data);
                        oModelRunACDOCA.setSizeLimit(500);
                        that.getView().setModel(oModelRunACDOCA, "oModelRunACDOCA");

                        jQuery.ajax({
                            type: "GET",
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            contentType: "application/json",
                            url: that.URL + `/praacdocadisplay?COMPANY_CODE=${companycode}&VENTURE=${venture}&POST1=${Start_date_format}&POST2=${End_date_format}`,
                            dataType: "json",
                            async: false,
                            success: function (data) {
                                that.globalModel.replicationdata = data;
                                var oModelRunACDOCAGet = new JSONModel(data);
                                oModelRunACDOCAGet.setSizeLimit(500);
                                that.getView().setModel(oModelRunACDOCAGet, "oModelRunACDOCAGet");
                                that.globalModel.replicationdata.data.forEach(element => {
                                    if (element.BLDAT) {
                                        var date = element.BLDAT.toString();
                                        var dataArray = date.split('');
                                        var format = dataArray[4] + '' + dataArray[5] + '-' + dataArray[6] + '' + dataArray[7] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3];
                                        element.BLDAT_FORMAT = format.toString();
                                    } else {
                                        element.BLDAT_FORMAT = '';
                                    }
                                    if (element.BUDAT) {
                                        var date = element.BUDAT.toString();
                                        var dataArray = date.split('');
                                        var format = dataArray[4] + '' + dataArray[5] + '-' + dataArray[6] + '' + dataArray[7] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3];
                                        element.BUDAT_FORMAT = format.toString();
                                    } else {
                                        element.BUDAT_FORMAT = '';
                                    }
                                    if (element.PRODPER) {
                                        var date = element.PRODPER.toString();
                                        var dataArray = date.split('');
                                        var format = dataArray[4] + '' + dataArray[5] + '-' + dataArray[6] + '' + dataArray[7] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3];
                                        element.PRODPER_FORMAT = format.toString();
                                    } else {
                                        element.PRODPER_FORMAT = '';
                                    }
                                    if (element.BILLM) {
                                        var date = element.BILLM.toString();
                                        var dataArray = date.split('');
                                        var format = dataArray[4] + '' + dataArray[5] + '-' + dataArray[6] + '' + dataArray[7] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3];
                                        element.BILLM_FORMAT = format.toString();
                                    } else {
                                        element.BILLM_FORMAT = '';
                                    }
                                    if (element.POM) {
                                        var date = element.POM.toString();
                                        var dataArray = date.split('');
                                        var format = dataArray[4] + '' + dataArray[5] + '-' + dataArray[6] + '' + dataArray[7] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3];
                                        element.POM_FORMAT = format.toString();
                                    } else {
                                        element.POM_FORMAT = '';
                                    }
                                });
                            }
                        });
                    },
                    error: function (e) {
                        BusyIndicator.hide();
                        console.log("error: " + e);
                    },
                });
           // });
        }},200);
        },

        OnViewScheduling: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RouteAutomatingReplication");
        },
    });
});