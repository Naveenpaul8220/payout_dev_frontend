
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

    return Controller.extend("payoutdev.controller.expense_transactions", {
        onInit: function () {
            var that = this;
            that.globalModel = that.getOwnerComponent().getModel("globalModel");
            var oModel = new JSONModel(that.globalModel);
            oModel.setSizeLimit(500);
            that.getView().setModel(oModel, "oModel");
            that.URL = that.globalModel.URL
            that.onCompanyCodeGet();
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
                progress += 1; // Adjust the step as needed
                that.byId("progressIndicator").setVisible(true);
                that.getView().byId("progressIndicator").setPercentValue(progress);
                that.getView().byId("progressIndicator").setDisplayValue("Replicate in progress: " + progress + "%");
                if (progress >= 100) {
                    clearInterval(that.progressInterval);
                    that.progressInterval = null;
                    that.byId("progressIndicator").setVisible(false);
            var data = [];
            var oModelRunACDOCAGet = new JSONModel(data);
            oModelRunACDOCAGet.setSizeLimit(500);
            that.getView().setModel(oModelRunACDOCAGet, "oModelRunACDOCAGet");
            var data1 = 0;
            var oModelRunACDOCA = new JSONModel(data1);
            oModelRunACDOCA.setSizeLimit(500);
            that.getView().setModel(oModelRunACDOCA, "oModelRunACDOCA");
            // 
            // setTimeout(function () {
            //     
                let companycode = that.getView().byId("GetCompanyCode").getSelectedKey();
                let venture = that.getView().byId("GetVenture").getSelectedKey();
                if ((!companycode) || (!venture)) {
                    MessageBox.warning ("Company Code/Venture should not be empty!!");
                    return false;
                }
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + `/praacctdocreplication?COMPANY_CODE=${companycode}&VENTURE=${venture}`,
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
                            url: that.URL + `/praacctdocdisplay?COMPANY_CODE=${companycode}&VENTURE=${venture}`,
                            dataType: "json",
                            async: false,
                            success: function (data) {
                                data.data.forEach(element => {
                                    if (element.SALE_DT) {
                                        var date = element.SALE_DT.toString();
                                        var dataArray = date.split('');
                                        var format = dataArray[4] + '' + dataArray[5] + '-' + dataArray[6] + '' + dataArray[7] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3];
                                        element.SALE_DT_FORMAT = format.toString();
                                    } else {
                                        element.SALE_DT_FORMAT = '';
                                    }
                                    if (element.ACCT_PERIOD) {
                                        var date = element.ACCT_PERIOD.toString();
                                        var dataArray = date.split('');
                                        var format = dataArray[4] + '' + dataArray[5] + '-' + dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3];
                                        element.ACCT_PERIOD_FORMAT = format.toString();
                                    } else {
                                        element.ACCT_PERIOD_FORMAT = '';
                                    }
                                    if (element.OIU_TIMESTAMP) {
                                        var date = element.OIU_TIMESTAMP.toString();
                                        var dataArray = date.split('');
                                        var format = dataArray[0] + '' + dataArray[1] + '' + dataArray[2] + '' + dataArray[3] + '-' + dataArray[4] + '' + dataArray[5] + '-' + dataArray[6] + '' + dataArray[7] + ' ' + dataArray[8] + '' + dataArray[9] + ':' + dataArray[10] + '' + dataArray[11] + ':' + dataArray[12] + '' + dataArray[13];
                                        element.OIU_TIMESTAMP_FORMAT = format.toString();
                                    } else {
                                        element.OIU_TIMESTAMP_FORMAT = '';
                                    }
                                });
                                var oModelRunACDOCAGet = new JSONModel(data);
                                oModelRunACDOCAGet.setSizeLimit(500);
                                that.getView().setModel(oModelRunACDOCAGet, "oModelRunACDOCAGet");
                            }
                        });
                    },
                    error: function (e) {
                        BusyIndicator.hide();
                        console.log("error: " + e);
                    },
                });
                // });
             }},50);
             },
    });
});