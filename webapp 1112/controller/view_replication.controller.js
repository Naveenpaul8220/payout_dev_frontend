
sap.ui.define([
    "sap/ui/core/mvc/Controller",
    'sap/ui/model/json/JSONModel',
    'sap/ui/core/library',
    "sap/ui/core/BusyIndicator",
    'sap/ui/model/Filter',
    'sap/ui/model/FilterOperator',
    "sap/m/MessageToast",
    'sap/m/MessageBox',

], function (Controller, JSONModel, coreLibrary, BusyIndicator, Filter, FilterOperator, MessageToast, MessageBox) {
    "use strict";
    var ValueState = coreLibrary.ValueState;

    return Controller.extend("payoutdev.controller.replication", {
        onInit: function () {
            var that = this;
            that.oResourceBundle = that.getOwnerComponent().getModel("i18n").getResourceBundle();
            this.oRouter = sap.ui.core.UIComponent.getRouterFor(this).getRoute("RouteViewReplication");
            this.oRouter.attachMatched(this.onRouteMatched, this);
            that.globalModel = that.getOwnerComponent().getModel("globalModel");
            var oModel = new JSONModel(that.globalModel);
            oModel.setSizeLimit(500);
            that.getView().setModel(oModel, "oModel");
            that.URL = that.globalModel.URL;
            that.onGetPaginationCOunt();
            that.onCompanyCodeGet();
            that.onAcdocadisplay();
           that.currentPage = 0;
           that.pageSize = 100;
            //  this.currentPage = 1;
            //  this.visibleRows = 10;
        },

        onRouteMatched: function () {
            this.onAcdocadisplay();
        },

        // onNextPage: function () {
        //     this.currentPage++;
        //     this.getView().byId("idset").setText("Page: " + this.currentPage + "/" + this.page);
        //     this.updateTable();
        // },

        // onPreviousPage: function () {
        //     if (this.currentPage > 1) {
        //         this.currentPage--;
        //         this.getView().byId("idset").setText("Page: " + this.currentPage + "/" + this.page);
        //         this.updateTable();
        //     }
        // },

        // updateTable: function () {
        //     var oTable = this.getView().byId("idACDOCAtable");
        //     var firstVisibleRow = this.currentPage * this.visibleRows;
        //     oTable.setFirstVisibleRow(firstVisibleRow);
        // },

        onPreviousPage:function(){
            this.currentPage -= 100;
            this.pageSize -= 100
            this.onAcdocadisplay();
          },

          onNextPage: function () {
            this.currentPage += 100;
            this.pageSize += 100
            this.onAcdocadisplay();
          },

        onAddPersistence: function () {
            var that = this;
            var sTextsavethisentry = this.oResourceBundle.getText("savethisentry");
            var sTextItemsSaved = this.oResourceBundle.getText("ItemsSaved");
            var oTable = this.getView().byId("idACDOCAtable");
            var aItems = oTable.getSelectedIndices();
            let getata = [];
            for (var i = 0; i < aItems.length; i++) {
                var oTableContext = oTable.getContextByIndex(aItems[i]).getProperty();
                getata.push(oTableContext);
            }
            getata.map((r) => delete r.BUDAT_FORMAT)
            getata.map((r) => delete r.PRODPER_FORMAT)
            getata.map((r) => delete r.BILLM_FORMAT)
            getata.map((r) => delete r.BLDAT_FORMAT)
            getata.map((r) => delete r.POM_FORMAT)
            let postdata = JSON.stringify(getata)
            sap.m.MessageBox.show(sTextsavethisentry,
                sap.m.MessageBox.Icon.QUESTION,
                "Confirmation",
                [sap.m.MessageBox.Action.YES, sap.m.MessageBox.Action.NO],
                function (oAction) {
                    if (oAction === sap.m.MessageBox.Action.YES) {
                        $.ajax({
                            url: that.URL + "/perACadd",
                            type: 'POST',
                            headers: {
                                auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                            },
                            data: postdata,
                            contentType: 'application/json; charset=utf-8',
                            success: function (data) {
                                that.onAcdocadisplay();
                                that.getView().getModel("oModel").refresh();
                                MessageToast.show(sTextItemsSaved);
                            },
                            error: function (e) {
                                console.log("error: " + e);
                            }
                        });
                    }
                });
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

        onViewPersistence: function () {
            var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
            oRouter.navTo("RoutePersistenceView");
        },

        onChangeCostCenter: function (oEvent) {
            var sTextValidCostCenter = this.oResourceBundle.getText("ValidCostCenter");
            var oValidatedComboBox = oEvent.getSource(),
                sSelectedKey = oValidatedComboBox.getSelectedKey(),
                sValue = oValidatedComboBox.getValue();
            if (!sSelectedKey && sValue) {
                oValidatedComboBox.setValueState(ValueState.Error);
                oValidatedComboBox.setValueStateText(sTextValidCostCenter);
            } else {
                oValidatedComboBox.setValueState(ValueState.None);
            }
        },

        onGetVentureReplication: function (oEvent) {
            var sTextValidVenture = this.oResourceBundle.getText("ValidVenture");
            var oValidatedComboBox = oEvent.getSource(),
                sSelectedKey = oValidatedComboBox.getSelectedKey(),
                sValue = oValidatedComboBox.getValue();
            if (!sSelectedKey && sValue) {
                oValidatedComboBox.setValueState(ValueState.Error);
                oValidatedComboBox.setValueStateText(sTextValidVenture);
            } else {
                oValidatedComboBox.setValueState(ValueState.None);
            }

            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                let venture = that.getView().byId("GetVenture").getSelectedKey();

                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/pracostcenter_cc_2022/" + venture,
                    dataType: "json",
                    async: false,
                    success: function (data) {
                        var oModelGetCostCenter = new JSONModel(data);
                        oModelGetCostCenter.setSizeLimit(500);
                        that.getView().setModel(oModelGetCostCenter, "oModelGetCostCenter");
                    },
                    error: function (e) {
                        console.log("error: " + e);
                    },
                });
            });
        },

        onGetVenture: function (oEvent) {
            var sTextValidCompanyCode = this.oResourceBundle.getText("ValidCompanyCode");
            var oValidatedComboBox = oEvent.getSource(),
                sSelectedKey = oValidatedComboBox.getSelectedKey(),
                sValue = oValidatedComboBox.getValue();
            if (!sSelectedKey && sValue) {
                oValidatedComboBox.setValueState(ValueState.Error);
                oValidatedComboBox.setValueStateText(sTextValidCompanyCode);
            } else {
                oValidatedComboBox.setValueState(ValueState.None);
            }

            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                let companycode = that.getView().byId("GetCompanyCode").getSelectedKey();
                that.getView().byId("GetVenture").setSelectedKey();
                that.getView().byId("costcenter").setSelectedKey();
                that.getView().byId("idaccountingdate").setValue();
                that.getView().byId("idproductionmonth").setValue();
                jQuery.ajax({
                    type: "GET",
                    headers: {
                        auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                    },
                    contentType: "application/json",
                    url: that.URL + "/praventurewithzero_cc_2022/" + companycode,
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

        onReset: function () {
            var oTable = this.getView().byId("idACDOCAtable");
            var oItemsBinding = oTable.getBinding();
            var oFilter = [];
            oItemsBinding.filter(oFilter);

            this.getView().byId("GetCompanyCode").setSelectedKey("");
            this.getView().byId("GetVenture").setSelectedKey("");
            this.getView().byId("costcenter").setSelectedKey("");
            this.getView().byId("idaccountingdate").setValue("");
            this.getView().byId("idproductionmonth").setValue("");
        },

        onSearch: function () {
            var that = this;
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
                var oTable = that.getView().byId("idACDOCAtable");
                var oItemsBinding = oTable.getBinding();
                let companycode = that.getView().byId("GetCompanyCode").getSelectedKey();
                let venture = that.getView().byId("GetVenture").getSelectedKey();
                let costcenter = that.getView().byId("costcenter").getSelectedKey();
                let accountingdate = that.getView().byId("idaccountingdate").getValue();
                let productionmonth = that.getView().byId("idproductionmonth").getValue();
                var sTextFiltersapplied = that.oResourceBundle.getText("Filtersapplied");

                if (accountingdate !== "") {
                    accountingdate = accountingdate.toString();
                    const myArray = accountingdate.split(' - ');
                    const accounting_start_date = myArray[0].toString()
                    var dataArray = accounting_start_date.split('/');
                    var Start_date_format = dataArray[2] + '' + dataArray[0] + '' + dataArray[1];
                    const accounting_end_date = myArray[1].toString()
                    var dataArray = accounting_end_date.split('/');
                    var End_date_format = dataArray[2] + '' + dataArray[0] + '' + dataArray[1];
                    productionmonth = productionmonth.toString();
                    const myArray1 = productionmonth.split(' - ');
                    const start_productionmonth = myArray1[0].toString()
                    const end_productionmonth = myArray[1].toString()
                }
                // if ((!companycode) && (!venture)) {
                //     MessageBox.warning ("Company Code/Venture should not be empty!!");
                //     return false;
                // }

                if (!companycode) {
                    var companySel = {};
                } else {
                    var companySel = new Filter("RBUKRS", FilterOperator.EQ, companycode);
                }
                if (!venture) {
                    var ventureSel = {};
                } else {
                    var ventureSel = new Filter("VNAME", FilterOperator.EQ, venture);
                }
                if (!costcenter) {
                    var costCenter = {};
                } else {
                    var costCenter = new Filter("RCNTR", FilterOperator.EQ, costcenter);
                }
                if (!accountingdate) {
                    var accountingDate = {};
                } else {
                    var accountingDate = new Filter("BUDAT", FilterOperator.BT, Start_date_format, End_date_format);
                }
                if (!productionmonth) {
                    var productionMonth = {};
                } else {
                    var productionMonth = new Filter("PRODPER_FORMAT", FilterOperator.EQ, productionmonth);
                }

                var oFilter = [companySel, ventureSel, costCenter, accountingDate, productionMonth];
                oItemsBinding.filter(oFilter, false);
                MessageToast.show(sTextFiltersapplied);
            });
        },

        onGetPaginationCOunt: function(){
            var that = this;
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + `/praacdocacount`,
                dataType: "json",
                async: true,
                success: function (data) {
                     that.page = Math.ceil(data.data[0].COUNT / 100);
                    // that.getView().byId("idset").setText("Pages: " + "1/" + that.page);  
                },
                error: function(e){
                    console.log("error" + e);
                }
            });
        },

        onAcdocadisplay: function () {
            var that = this;
            if (that.currentPage === 0 && that.pageSize === 100) {
                that.byId("back").setEnabled(false)
            } else {
                that.byId("back").setEnabled(true)
            }
            BusyIndicator.show(0);
            setTimeout(function () {
                BusyIndicator.hide();
            jQuery.ajax({
                type: "GET",
                headers: {
                    auth_token: "60afd48d-70ba-44e6-b926-3cb4c845dd30"
                },
                contentType: "application/json",
                url: that.URL + "/praacdocadisplayfull?from=" + that.currentPage + "&to=" + that.pageSize,
                dataType: "json",
                async: false,
                success: function (data) {
                     that.globalModel.count = data.data.length;
                     if (that.globalModel.count === 0) {
                        that.byId("next").setEnabled(false)
                    } else {
                        that.byId("next").setEnabled(true)
                    }
                    that.globalModel.replicationdata = data;
                    var oModelRunACDOCAGet = new JSONModel(data.data);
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
                },
                error: function(){
                    console.log("error" + e);
                }
            });
        });
        },
    });
});